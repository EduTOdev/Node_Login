// routes/router.js

import express from 'express'
const router = express.Router();
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid';
import db from '../lib/db.js';
import userMiddleware from '../middleware/users.js';

// http://localhost:3000/api/sign-up
router.post('/sign-up', userMiddleware.validateRegister, (req, res, next) => {
  db.query(
    'SELECT id FROM users WHERE LOWER(username) = LOWER(?)',
    [req.body.username],
    (err, result) => {
      if (result && result.length) {
        // error
        return res.status(409).send({
          message: 'This username is already in use!',
        });
      } else {
        // username not in use
        bcrypt.hash(req.body.password, 10, (err, hash) => {
          if (err) {
            return res.status(500).send({
              message: err,
            });
          } else {
            db.query(
              'INSERT INTO users (id, username, password, registered) VALUES (?, ?, ?, now());',
              [uuidv4(), req.body.username, hash],
              (err, result) => {
                if (err) {
                  return res.status(400).send({
                    message: err,
                  });
                }
                return res.status(201).send({
                  message: 'Registered!',
                });
              }
            );
          }
        });
      }
    }
  );
});

// http://localhost:3000/api/login
router.post('/login', (req, res, next) => {
  db.query(
    `SELECT * FROM users WHERE username = ?;`,
    [req.body.username],
    (err, result) => {
      if (err) {
        return res.status(400).send({
          message: err,
        });
      }
      if (!result.length) {
        return res.status(400).send({
          message: 'Username or password incorrect!',
        });
      }

      bcrypt.compare(
        req.body.password,
        result[0]['password'],
        (bErr, bResult) => {
          if (bErr) {
            return res.status(400).send({
              message: 'Username or password incorrect!',
            });
          }
          if (bResult) {
            // password match
            const token = jwt.sign(
              {
                username: result[0].username,
                userId: result[0].id,
                administrator: result[0].administrator
              },
              'SECRETKEY',
              { expiresIn: '7d' }
            );
            db.query(`UPDATE users SET last_login = now() WHERE id = ?;`, [
              result[0].id,
            ]);
            return res.status(200).send({
              message: 'Logged in!',
              token,
              user: result[0],
            });
          }
          return res.status(400).send({
            message: 'Username or password incorrect!',
          });
        }
      );
    }
  );
});

// http://localhost:3000/api/secret-route
router.get('/secret-route', userMiddleware.isLoggedIn, (req, res, next) => {
  console.log(req.userData);
  res.send('This is secret content!');
});

// http://localhost:3000/api/productos
router.get("/productos", userMiddleware.isLoggedIn, (req, res) => {
  db.query(
    "SELECT * FROM productos;",
    (err, result) => {
      if (err) {
        return res.status(400).send({
          message: err,
        });
      }
      if (!result.length) {
        return res.status(200).send({
          productos: [],
          message: 'No hay productos!',
        });
      }

      res.status(200).json({
        productos: result,
      });
    }
  );
});

// http://localhost:3000/api/productos/buscar
router.get("/productos/buscar", userMiddleware.isLoggedIn, (req, res) => {
  db.query(
    "SELECT * FROM productos WHERE LOWER(nombre) LIKE LOWER(?);",
    [`%${req.query.nombre}%`],
    (err, result) => {
      if (err) {
        return res.status(400).send({
          message: err,
        });
      }
      if (!result.length) {
        return res.status(200).send({
          productos: [],
          message: 'No hay productos con ese nombre!',
        });
      }

      res.status(201).json({
        productos: result,
      });
    }
  );
});

// http://localhost:3000/api/pedidos
router.get("/pedidos", userMiddleware.isLoggedIn, (req, res) => {
  const idUser = req.userData.userId;

  db.query(
    `SELECT * FROM pedidos WHERE idUser = ?`,
    [idUser],
    (err, pedidos) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }
      
      db.query(
        `SELECT dp.*, p.nombre FROM detallesPedidos dp INNER JOIN productos p ON dp.idProducto = p.id`,
        (err2, detalles) => {
          if(err2){
            return res.status(400).json({
              message: err2
            });
          }
          res.status(200).json({
            pedidos,
            detalles
          });
        }
      );
    }
  );
});

router.post("/pedidos", userMiddleware.isLoggedIn, (req, res) => {
  const idUser = req.userData.userId;
  db.query(
    `INSERT INTO pedidos (id, idUser) VALUES (?, ?)`,
    [uuidv4(), idUser],
    (err, result) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }
      res.status(201).json({
        message: "Pedido creado"
      });
    }
  );
});

// http://localhost:3000/api/pedidos/:id
router.get("/pedidos/:id", userMiddleware.isLoggedIn, (req, res) => {
  const idPedido = req.params.id;
  db.query(
    `SELECT dp.id, dp.idProducto, dp.cantidad, p.nombre, p.precio FROM detallesPedidos dp INNER JOIN productos p ON dp.idProducto = p.id WHERE dp.idPedido = ?`,
    [idPedido],
    (err, result) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }

      res.status(200).json({
        detalles: result
      });
    }
  );
});

// http://localhost:3000/api/pedidos/agregar
router.post("/pedidos/agregar", userMiddleware.isLoggedIn, (req, res) => {
  const {idPedido, idProducto} = req.body;
  db.query(
    `SELECT * FROM detallesPedidos WHERE idPedido = ? AND idProducto = ? `,
    [idPedido, idProducto],
    (err, result) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }

      // Si ya existe sumar
      if(result.length){
        db.query(
          `UPDATE detallesPedidos SET cantidad = cantidad + 1 WHERE idPedido = ? AND idProducto = ?`,
          [idPedido, idProducto]
        );
        return res.status(200).json({
          message: "Cantidad aumentada en 1!"
        });
      }

      // Si no crear
      db.query(
        `INSERT INTO detallesPedidos (id, idPedido, idProducto, cantidad) VALUES (?, ?, ?, 1)`,
        [uuidv4(), idPedido, idProducto],
        (err2) => {
          if(err2){
            return res.status(400).json({
              message: err2
            });
          }
          res.status(201).json({
            message: "Nuevo Producto Agregado!"
          });
        }
      );
    }
  );
});

// http://localhost:3000/api/pedidos/quitar
router.post("/pedidos/quitar", userMiddleware.isLoggedIn, (req, res) => {
  const { idPedido, idProducto } = req.body;

  db.query(
    `SELECT * FROM detallesPedidos WHERE idPedido = ? AND idProducto = ?`,
    [idPedido, idProducto],
    (err, result) => {
      if(err || !result.length){
        return res.status(400).json({
          message: "No se encontro el producto!"
        });
      }

      const cantidad = result[0].cantidad;

      // Si es 1 eliminar
      if(cantidad <= 1){
        db.query(
          `DELETE FROM detallesPedidos WHERE idPedido = ? AND idProducto = ?`,
          [idPedido, idProducto]
        );
        return res.status(200).json({
          message: "Se elimino el producto!"
        });
      }

      // Si no restar
      db.query(
        `UPDATE detallesPedidos SET cantidad = cantidad - 1 WHERE idPedido = ? AND idProducto = ?`,
        [idPedido, idProducto]
      );
      res.status(200).json({
        message: "Cantidad reducida en 1!"
      });
    }
  );
});

// ADMINS yo bien admin

// http://localhost:3000/api/admin/users
router.get("/admin/users", userMiddleware.isLoggedIn, userMiddleware.isAdmin, (req, res) => {
  db.query(
    `SELECT * FROM users`,
    (err, result) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }

      res.status(200).json({
        users: result
      });
    }
  );
});

// http://localhost:3000/api/admin/productos
router.get("/admin/productos", userMiddleware.isLoggedIn, userMiddleware.isAdmin, (req, res) => {
  db.query(
    "SELECT * FROM productos;",
    (err, result) => {
      if (err) {
        return res.status(400).send({
          message: err,
        });
      }
      if (!result.length) {
        return res.status(200).send({
          productos: [],
          message: 'No hay productos!',
        });
      }

      res.status(200).json({
        productos: result,
      });
    }
  );
});

// http://localhost:3000/api/admin/productos
router.post("/admin/productos", userMiddleware.isLoggedIn, userMiddleware.isAdmin, (req, res) => {
  const {nombre, precio, descripcion} = req.body;

  db.query(
    `INSERT INTO productos (id, nombre, precio, descripcion) VALUES (?, ?, ?, ?) `,
    [uuidv4(), nombre, precio, descripcion ],
    (err, result) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }

      res.status(201).json({
        message: "Producto agregado!"
      });
    }
  );
});

// http://localhost:3000/api/admin/productos/:id
router.put("/admin/productos/:id", userMiddleware.isLoggedIn, userMiddleware.isAdmin, (req, res) => {
  const idProducto = req.params.id;
  const {nombre, precio, descripcion} = req.body;

  db.query(
    `UPDATE productos SET nombre = ?, precio = ?, descripcion = ? WHERE id = ? `,
    [nombre, precio, descripcion, idProducto],
    (err, result) => {
      if(err){
        return res.status(400).json({
          message: err
        });
      }

      res.status(200).json({
        message: "Producto actualizado!"
      });
    }
  );
});

export default router;