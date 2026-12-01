(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * 2D collision detection helpers supporting AABB, Circle, and Point shapes.
   */
  const Collision = {
    aabbIntersects(a, b) {
      return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      );
    },

    aabbOverlap(a, b) {
      const aCenterX = a.x + a.width / 2;
      const aCenterY = a.y + a.height / 2;
      const bCenterX = b.x + b.width / 2;
      const bCenterY = b.y + b.height / 2;

      const dx = aCenterX - bCenterX;
      const dy = aCenterY - bCenterY;
      const overlapX = (a.width + b.width) / 2 - Math.abs(dx);
      const overlapY = (a.height + b.height) / 2 - Math.abs(dy);

      if (overlapX <= 0 || overlapY <= 0) {
        return { hit: false, nx: 0, ny: 0, penetration: 0 };
      }

      if (overlapX < overlapY) {
        return {
          hit: true,
          nx: dx < 0 ? -1 : 1,
          ny: 0,
          penetration: overlapX,
        };
      }

      return {
        hit: true,
        nx: 0,
        ny: dy < 0 ? -1 : 1,
        penetration: overlapY,
      };
    },

    circleIntersects(a, b) {
      const dx = a.cx - b.cx;
      const dy = a.cy - b.cy;
      const radiusSum = a.radius + b.radius;
      return dx * dx + dy * dy < radiusSum * radiusSum;
    },

    circleOverlap(a, b) {
      const dx = a.cx - b.cx;
      const dy = a.cy - b.cy;
      const radiusSum = a.radius + b.radius;
      const distSq = dx * dx + dy * dy;

      if (distSq >= radiusSum * radiusSum) {
        return { hit: false, nx: 0, ny: 0, penetration: 0 };
      }

      const dist = Math.sqrt(distSq);
      if (dist === 0) {
        return { hit: true, nx: 1, ny: 0, penetration: radiusSum };
      }

      return {
        hit: true,
        nx: dx / dist,
        ny: dy / dist,
        penetration: radiusSum - dist,
      };
    },

    circleAabbIntersects(circle, rect) {
      const closestX = Math.max(rect.x, Math.min(circle.cx, rect.x + rect.width));
      const closestY = Math.max(rect.y, Math.min(circle.cy, rect.y + rect.height));
      const dx = circle.cx - closestX;
      const dy = circle.cy - closestY;
      return dx * dx + dy * dy < circle.radius * circle.radius;
    },

    pointInRect(px, py, rect) {
      return (
        px >= rect.x &&
        px <= rect.x + rect.width &&
        py >= rect.y &&
        py <= rect.y + rect.height
      );
    },

    pointInCircle(px, py, circle) {
      const dx = px - circle.cx;
      const dy = py - circle.cy;
      return dx * dx + dy * dy <= circle.radius * circle.radius;
    },

    clampToBounds(entity, bounds) {
      const result = {
        hitLeft: false,
        hitRight: false,
        hitTop: false,
        hitBottom: false,
      };

      if (entity.x < bounds.x) {
        entity.x = bounds.x;
        if (entity.vx < 0) entity.vx = 0;
        result.hitLeft = true;
      } else if (entity.x + entity.width > bounds.x + bounds.width) {
        entity.x = bounds.x + bounds.width - entity.width;
        if (entity.vx > 0) entity.vx = 0;
        result.hitRight = true;
      }

      if (entity.y < bounds.y) {
        entity.y = bounds.y;
        if (entity.vy < 0) entity.vy = 0;
        result.hitTop = true;
      } else if (entity.y + entity.height > bounds.y + bounds.height) {
        entity.y = bounds.y + bounds.height - entity.height;
        if (entity.vy > 0) entity.vy = 0;
        result.hitBottom = true;
      }

      return result;
    },
  };

  /**
   * Reusable 2D game entity with velocity, acceleration, friction, and collider bounds.
   */
  class Entity {
    /**
     * @param {Object} [options]
     */
    constructor(options = {}) {
      this.id = options.id || `entity-${Math.random().toString(36).slice(2, 9)}`;
      this.tag = options.tag || "entity";
      this.x = options.x || 0;
      this.y = options.y || 0;
      this.width = options.width || 32;
      this.height = options.height || 32;
      this.vx = options.vx || 0;
      this.vy = options.vy || 0;
      this.ax = options.ax || 0;
      this.ay = options.ay || 0;
      this.maxSpeed = options.maxSpeed ?? Infinity;
      this.friction = options.friction ?? 0;
      this.solid = options.solid ?? true;
      this.isStatic = options.isStatic ?? false;
      this.active = options.active ?? true;
      this.colliderType = options.colliderType || "aabb";
      this.radius =
        options.radius ?? Math.min(this.width, this.height) * 0.5;
      this.onCollisionCallback = options.onCollision || null;
    }

    getBounds() {
      return {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height,
      };
    }

    getCircle() {
      return {
        cx: this.x + this.width / 2,
        cy: this.y + this.height / 2,
        radius: this.radius,
      };
    }

    getCenter() {
      return {
        x: this.x + this.width / 2,
        y: this.y + this.height / 2,
      };
    }

    /**
     * Integrates acceleration, friction, speed clamping, and position.
     * @param {number} dt
     */
    update(dt) {
      if (!this.active || this.isStatic) return;

      this.vx += this.ax * dt;
      this.vy += this.ay * dt;

      if (this.friction > 0) {
        const damping = Math.max(0, 1 - this.friction * dt);
        this.vx *= damping;
        this.vy *= damping;
      }

      if (Number.isFinite(this.maxSpeed)) {
        const speedSq = this.vx * this.vx + this.vy * this.vy;
        if (speedSq > this.maxSpeed * this.maxSpeed) {
          const scale = this.maxSpeed / Math.sqrt(speedSq);
          this.vx *= scale;
          this.vy *= scale;
        }
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }

    onCollision(other, info) {
      if (this.onCollisionCallback) {
        this.onCollisionCallback(other, info, this);
      }
    }
  }

  /**
   * Reusable 2D movement and collision world supporting solid resolution,
   * trigger overlaps, and boundary clamping.
   */
  class PhysicsWorld {
    /**
     * @param {{x: number, y: number, width: number, height: number}|null} [bounds=null]
     */
    constructor(bounds = null) {
      this.entities = [];
      this.bounds = bounds;
    }

    setBounds(x, y, width, height) {
      this.bounds = { x, y, width, height };
    }

    clearBounds() {
      this.bounds = null;
    }

    addEntity(entity) {
      this.entities.push(entity);
      return entity;
    }

    removeEntity(id) {
      this.entities = this.entities.filter((e) => e.id !== id);
    }

    clear() {
      this.entities = [];
    }

    getEntitiesByTag(tag) {
      return this.entities.filter((e) => e.active && e.tag === tag);
    }

    /**
     * Steps all active entities, clamps to world bounds, and resolves collisions.
     * @param {number} dt
     * @returns {Array<{a: Entity, b: Entity, info: Object}>}
     */
    step(dt) {
      const activeEntities = this.entities.filter((e) => e.active);
      const collisions = [];

      for (const entity of activeEntities) {
        entity.update(dt);
        if (this.bounds && !entity.isStatic) {
          Collision.clampToBounds(entity, this.bounds);
        }
      }

      for (let i = 0; i < activeEntities.length; i += 1) {
        for (let j = i + 1; j < activeEntities.length; j += 1) {
          const a = activeEntities[i];
          const b = activeEntities[j];

          if (a.isStatic && b.isStatic) continue;

          const info = this.detectPairCollision(a, b);
          if (!info.hit) continue;

          if (a.solid && b.solid) {
            this.resolvePairCollision(a, b, info);
          }

          a.onCollision(b, info);
          b.onCollision(a, {
            hit: true,
            nx: -info.nx,
            ny: -info.ny,
            penetration: info.penetration,
          });
          collisions.push({ a, b, info });
        }
      }

      return collisions;
    }

    detectPairCollision(a, b) {
      if (a.colliderType === "circle" && b.colliderType === "circle") {
        return Collision.circleOverlap(a.getCircle(), b.getCircle());
      }
      return Collision.aabbOverlap(a.getBounds(), b.getBounds());
    }

    resolvePairCollision(a, b, info) {
      if (a.isStatic && !b.isStatic) {
        b.x -= info.nx * info.penetration;
        b.y -= info.ny * info.penetration;
        if (info.nx !== 0) b.vx = 0;
        if (info.ny !== 0) b.vy = 0;
      } else if (!a.isStatic && b.isStatic) {
        a.x += info.nx * info.penetration;
        a.y += info.ny * info.penetration;
        if (info.nx !== 0) a.vx = 0;
        if (info.ny !== 0) a.vy = 0;
      } else {
        const half = info.penetration * 0.5;
        a.x += info.nx * half;
        a.y += info.ny * half;
        b.x -= info.nx * half;
        b.y -= info.ny * half;
      }
    }
  }

  AIRobotLab.Collision = Collision;
  AIRobotLab.Entity = Entity;
  AIRobotLab.PhysicsWorld = PhysicsWorld;
})();
