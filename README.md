# Proyecto Final - Edu

API con los recursos necesarios para ejecutar los siguientes comandos:
## Cliente
- Registrarse (POST)
- Loguearse (POST)
- Buscar productos (GET)
- Recuperar todos los productos (GET)
- Recuperar sus pedidos (GET)
- Crear un nuevo pedido con uno o mas productos (POST)

## Administrador
- Loguearse (POST)
- Recuperar todos los clientes (GET)
- Recuperar todos los productos (GET)
- Modificar un producto (PUT)
- Agregar un producto nuevo (POST)

## Para iniciar la API
```
node index.js
```

# Base de datos

## Users

```sql
create table users (
    id varchar(255) not null,
    username varchar(255) not null,
    password varchar(255) not null,
    registered datetime not null,
    last_login datetime,
    administrator bool not null default false,
    primary key (id)
);
```

---

## Productos

```sql
create table productos (
    id varchar(255) not null,
    nombre varchar(255) not null,
    precio double not null,
    descripcion text not null,
    primary key (id)
);
```

## Pedidos

```sql
create table pedidos (
    id varchar(255) not null,
    idUser varchar(255) not null,
    foreign key (idUser) references users(id),
    primary key (id)
);
```

## Detalles Pedidos

```sql
create table detallesPedidos (
id varchar(255) not null,
idPedido varchar(255) not null,
foreign key (idPedido) references pedidos(id),
idProducto varchar(255) not null,
foreign key (idProducto) references productos(id),
cantidad int not null,
primary key (id)
);
```

# Metodos

## Sign-up (POST)

```http
/api/sign-up
```

Body:

```json
{
    "username": "nombre",
    "password": "contraseña",
    "password_repeat": "contraseña"
}
```


## Login (POST)

```http
/api/login
```

Body:

```json
{
    "username": "nombre",
    "password": "contraseña",
}
```

## Productos (GET)

```http
/api/productos
```

Headers:
```
Key: Authorization
Value: Bearer Token
```
Se reemplaza token por el token obtenido al iniciar sesión

## Buscar Producto (GET)

```http
/api/productos/buscar?nombre=busqueda
```
Se reemplaza busqueda por el nombre del producto a buscar

Headers:
```
Key: Authorization
Value: Bearer Token
```
Se reemplaza token por el token obtenido al iniciar sesión

## Recuperar Pedidos (GET)

```http
/api/pedidos
```

Headers:
```
Key: Authorization
Value: Bearer Token
```

Se reemplaza token por el token obtenido al iniciar sesión

## Crear Pedido (POST)

```http
/api/pedidos
```

Headers:
```
Key: Authorization
Value: Bearer Token
```

Se reemplaza token por el token obtenido al iniciar sesión


## Agregar Producto a Pedido (POST)

```http
/api/pedidos/agregar
```

Headers:
```
Key: Authorization
Value: Bearer Token
Content-Type: application/json
```

Body:

```json
{
    "idPedido": "id_pedido",
    "idProducto": "id_producto"
}
```

Se reemplaza:
- id_pedido por el id del pedido
- id_producto por el id del producto

## Quitar Producto de Pedido (POST)

```http
/api/pedidos/quitar
```

Headers:
```
Key: Authorization
Value: Bearer Token
Content-Type: application/json
```

Body:

```json
{
    "idPedido": "id_pedido",
    "idProducto": "id_producto"
}
```

Se reemplaza:
- id_pedido por el id del pedido
- id_producto por el id del producto

# Métodos Administrador

## Recuperar Todos los Usuarios (GET)

```http
/api/admin/users
```

Headers:
```
Key: Authorization
Value: Bearer Token
```

Se reemplaza token por el token obtenido al iniciar sesión


## Recuperar Todos los Productos (GET)

```http
/api/admin/productos
```

Headers:
```
Key: Authorization
Value: Bearer Token
```

Se reemplaza token por el token obtenido al iniciar sesión

## Agregar Producto (POST)

```http
/api/admin/productos
```

Headers:
```
Key: Authorization
Value: Bearer Token
Content-Type: application/json
```

Body:

```json
{
    "nombre": "nombre",
    "precio": precio,
    "descripcion": "descripcion"
}
```

Se reemplaza:
- nombre por el nombre del producto
- precio por el precio del producto
- descripcion por la descripción del producto

## Modificar Producto (PUT)

```http
/api/admin/productos/:id
```

Se reemplaza:
- :id por el id del producto a modificar

Headers:
```
Key: Authorization
Value: Bearer Token
Content-Type: application/json
```

Body:

```json
{
    "nombre": "nombre",
    "precio": precio,
    "descripcion": "descripcion"
}
```

Se reemplaza:
- nombre por el nuevo nombre del producto
- precio por el nuevo precio del producto
- descripcion por la nueva descripción del producto