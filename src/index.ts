import express, { Request, Response } from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

interface Vehicle {
    id: number;
    brand: string;
    model: string;
    year: number;
    available: boolean;
}

let vehicles: Vehicle[] = [
    { id: 1, brand: "Toyota", model: "Hilux", year: 2020, available: true },
    { id: 2, brand: "Chevrolet", model: "Spark", year: 2018, available: false }
];

// Sirve para generar un nuevo id
function nextId() {
    let max = 0;

    for (const v of vehicles) {
        if (v.id > max) {
            max = v.id;
        }
    }

    return max + 1;
}


// Devuelve los datos de los vehículos.
app.get("/vehicles", (req: Request, res: Response) => {
    res.json(vehicles);
});

// Devuelve los vehículos que cumplan con la condición (available === true)

app.get("/available-vehicles", (req: Request, res: Response) => {
    const available = vehicles.filter(v => v.available);
    res.json(available);
});

// Crea un nuevo vehículo.
app.post("/vehicles", (req: Request, res: Response) => {
    const { brand, model, year } = req.body || {};
    if (!brand || !model || typeof year !== "number") {
        return res.status(400).json({ message: "Datos inválidos. Debe enviar brand, model y year." });
    }

    const vehicle: Vehicle = {
        id: nextId(),
        brand,
        model,
        year,
        available: true
    };

    vehicles.push(vehicle);
    res.status(201).json({ message: "Vehicle added successfully", vehicle });
});

// Actualiza completamente un vehiculo, si no existe lo crea
app.put("/vehicles", (req: Request, res: Response) => {
    const { id, brand, model, year, available } = req.body || {};
    if (typeof id !== "number" || !brand || !model || typeof year !== "number" || typeof available !== "boolean") {
        return res.status(400).json({ message: "El cuerpo de la solicitud es inválido. Debe enviar id, brand, model, year y available." });
    }

    const index = vehicles.findIndex(v => v.id === id);
    const newVehicle: Vehicle = { id, brand, model, year, available };

    if (index >= 0) {
        vehicles[index] = newVehicle;
        return res.json({ message: "Vehicle updated successfully", vehicle: newVehicle });
    } else {
        vehicles.push(newVehicle);
        return res.status(201).json({ message: "Vehicle added successfully", vehicle: newVehicle });
    }
});

// Actualiza una parte de un vehiculo
app.patch("/vehicles", (req, res) => {
    const { id, ...patch } = req.body;

    if (!id) {
        return res.status(400).json({ message: "El id es requerido" });
    }

    const vehicle = vehicles.find(v => v.id === id);

    if (!vehicle) {
        return res.status(404).json({ message: "Vehiculo no encontrado" });
    }

    Object.assign(vehicle, patch);

    res.json({
        message: "Vehicle partially updated",
        vehicle
    });
});

// Elimina un vehiculo
app.delete("/vehicles", (req: Request, res: Response) => {
    const { id } = req.body || {};
    if (typeof id !== "number") {
        return res.status(400).json({ message: "Debe enviar un id para eliminar el vehículo" });
    }

    const index = vehicles.findIndex(v => v.id === id);
    if (index === -1) {
        return res.status(404).json({ message: "Vehículo no encontrado." });
    }

    vehicles.splice(index, 1);
    res.json({ message: "Vehicle deleted successfully" });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando en el puerto ${PORT}`);
});