export type FarmaData = {
  categories: any[];
  sucursales: any[];
  products: any[];
  employees: any[];
  customers: any[];
  sales: any[];
};

export function parseCSV(text: string): any[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 1) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj: any = {};
    headers.forEach((header, i) => {
      let val: any = values[i];
      // Basic type guessing
      if (!isNaN(val) && val !== '') {
        val = Number(val);
      }
      obj[header] = val;
    });
    return obj;
  });
}

export const DATA_SCHEMAS = {
  'categorias.csv': ['id_categoria', 'nombre_categoria', 'descripcion'],
  'sucursales.csv': ['id_sucursal', 'nombre_sucursal', 'ciudad', 'direccion', 'telefono'],
  'productos.csv': ['id_producto', 'nombre_producto', 'id_categoria', 'precio_venta', 'costo'],
  'empleados.csv': ['id_empleado', 'nombre_empleado', 'cargo', 'id_sucursal', 'salario'],
  'clientes.csv': ['id_cliente', 'nombre_cliente', 'correo', 'telefono'],
  'ventas.csv': ['id_venta', 'fecha', 'id_cliente', 'id_empleado', 'id_sucursal', 'id_producto', 'cantidad', 'precio_unitario', 'subtotal', 'metodo_pago']
};

export function validateReferentialIntegrity(data: FarmaData): string[] {
  const errors: string[] = [];
  const customerIds = new Set(data.customers.map(c => c.id_cliente));
  const employeeIds = new Set(data.employees.map(e => e.id_empleado));
  const sucursalIds = new Set(data.sucursales.map(s => s.id_sucursal));
  const productIds = new Set(data.products.map(p => p.id_producto));
  const categoryIds = new Set(data.categories.map(c => c.id_categoria));

  // Omit nuls and validate references
  data.sales = data.sales.filter((sale, index) => {
    const hasNulls = !sale.id_venta || !sale.fecha || sale.subtotal === undefined || sale.subtotal === null || sale.subtotal === '';
    
    if (hasNulls) {
      errors.push(`Venta fila ${index + 2}: Omitida por valores nulos en campos clave.`);
      return false;
    }

    if (!customerIds.has(sale.id_cliente)) {
      errors.push(`Venta ${sale.id_venta}: Cliente ID ${sale.id_cliente} no existe en clientes.csv.`);
      return false;
    }
    if (!employeeIds.has(sale.id_empleado)) {
      errors.push(`Venta ${sale.id_venta}: Empleado ID ${sale.id_empleado} no existe en empleados.csv.`);
      return false;
    }
    if (!sucursalIds.has(sale.id_sucursal)) {
      errors.push(`Venta ${sale.id_venta}: Sucursal ID ${sale.id_sucursal} no existe en sucursales.csv.`);
      return false;
    }
    if (!productIds.has(sale.id_producto)) {
      errors.push(`Venta ${sale.id_venta}: Producto ID ${sale.id_producto} no existe en productos.csv.`);
      return false;
    }
    
    return true;
  });

  data.products.forEach(p => {
    if (!categoryIds.has(p.id_categoria)) errors.push(`Producto ${p.id_producto}: Categoría ID ${p.id_categoria} no existe.`);
  });

  data.employees.forEach(e => {
    if (!sucursalIds.has(e.id_sucursal)) errors.push(`Empleado ${e.id_empleado}: Sucursal ID ${e.id_sucursal} no existe.`);
  });

  return errors;
}
