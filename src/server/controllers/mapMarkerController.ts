import { Request, Response } from "express";
import { mapMarkerService } from "../services/mapMarkerService";
import type { MapMarker } from "@prisma/client";
import path from "path";
import fs from "fs";

export const mapMarkerController = {
  getAllMapMarkers: async (req: Request, res: Response) => {
    try {
      const searchTerm = req.query.search as string;

      let tenants: MapMarker[];

      tenants = await mapMarkerService.getAllMapMarkers();

      res.status(200).json(tenants);
    } catch (error) {
      console.error("Error fetching tenants:", error);
      res.status(500).json({ message: "Error fetching tenants" });
    }
  },

  getMapMarkerById: async (req: Request, res: Response): Promise<any> => {
    try {
      const { id } = req.params;
      const marker = await mapMarkerService.getMapMarkerById(id);
      if (!marker) return res.status(404).json({ message: "Marker not found" });
      res.status(200).json(marker);
    } catch (error) {
      console.error("Error fetching marker by ID:", error);
      res.status(500).json({ message: "Error fetching marker by ID" });
    }
    
  },

  getMapMarkerByTenantId: async (
    req: Request,
    res: Response
  ): Promise<any> => {
    try {
      const { tenantid } = req.params;
      const marker = await mapMarkerService.getMapMarkerByTenantId(tenantid);
      if (!marker) return res.status(404).json({ message: "Marker not found" });
      res.status(200).json(marker);
    } catch (error) {
      console.error("Error fetching marker by tenant ID:", error);
      res.status(500).json({ message: "Error fetching marker by tenant ID" });
    }
  },

  getMapMarkerByIcon: async (req: Request, res: Response) => {
    try {
      const { icon } = req.params;
      const markers = await mapMarkerService.getMapMarkerByIcon(icon);
      res.status(200).json(markers);
    } catch (error) {
      console.error("Error fetching markers by icon:", error);
      res.status(500).json({ message: "Error fetching markers by icon" });
    }
  },

  getMapMarkerByLat: async (req: Request, res: Response) => {
    try {
      const { latitude } = req.params;
      const markers = await mapMarkerService.getMapMarkerByLatitude(
        parseFloat(latitude)
      );
      res.status(200).json(markers);
    } catch (error) {
      console.error("Error fetching markers by latitude:", error);
      res.status(500).json({ message: "Error fetching markers by latitude" });
    }
  },

  getMapMarkerByLon: async (req: Request, res: Response) => {
    try {
      const { longitude } = req.params;
      const markers = await mapMarkerService.getMapMarkerByLongitude(
        parseFloat(longitude)
      );
      res.status(200).json(markers);
    } catch (error) {
      console.error("Error fetching markers by longitude:", error);
      res.status(500).json({ message: "Error fetching markers by longitude" });
    }
  },

  getMapMarkerByTooltipDirection: async (req: Request, res: Response) => {
    try {
      const { tooltipdirection } = req.params;
      const markers = await mapMarkerService.getMapMarkerByTooltipDirection(
        tooltipdirection
      );
      res.status(200).json(markers);
    } catch (error) {
      console.error("Error fetching markers by tooltip direction:", error);
      res
        .status(500)
        .json({ message: "Error fetching markers by tooltip direction" });
    }
  },

  createMapMarker: async (req: Request, res: Response) => {
    try {
      const data = req.body;
      const newMarker = await mapMarkerService.createMapMarker(data);
      res.status(201).json(newMarker);
    } catch (error) {
      console.error("Error creating map marker:", error);
      res.status(500).json({ message: "Error creating map marker" });
    }
  },

  updateMapMarker: async (req: Request, res: Response): Promise<any> => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updated = await mapMarkerService.updateMapMarker(id, updates);
      if (!updated)
        return res.status(404).json({ message: "Marker not found" });
      res.status(200).json(updated);
    } catch (error) {
      console.error("Error updating map marker:", error);
      res.status(500).json({ message: "Error updating map marker" });
    }
  },

  deleteMapMarker: async (req: Request, res: Response): Promise<any> => {
    try {
      const { id } = req.params;
      const deleted = await mapMarkerService.deleteMapMarker(id);
      if (!deleted)
        return res.status(404).json({ message: "Marker not found" });
      res.status(200).json({ message: "Marker deleted" });
    } catch (error) {
      console.error("Error deleting map marker:", error);
      res.status(500).json({ message: "Error deleting map marker" });
    }
  },

  uploadIcon: (req: Request, res: Response): void => {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }
    const iconKey = path.parse(req.file.filename).name;
    const iconUrl = `/src/assets/icons/${req.file.filename}`;
    res.json({ iconKey, iconUrl });
  },

  getAllIcons: (req: Request, res: Response): void => {
    const iconsDir = path.join(process.cwd(), 'src/assets/icons');
    fs.readdir(iconsDir, (err, files) => {
      if (err) {
        res.status(500).json({ error: 'Failed to read icons directory' });
        return;
      }
      const icons = files
        .filter((file) => file.endsWith('.svg'))
        .map((file) => ({
          value: path.parse(file).name,
          label: path.parse(file).name.charAt(0).toUpperCase() + path.parse(file).name.slice(1),
          url: `/src/assets/icons/${file}`,
        }));
      res.json(icons);
    });
  }
};

