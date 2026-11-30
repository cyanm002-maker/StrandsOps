
import axios from "axios";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "OpsRanger Backend is running!"
    });
});

// Receive AWS alerts
app.post("/api/v1/alerts", async (req, res) => {
    const { client_id, alert_message } = req.body;

    // Validate incoming alert
    if (!client_id || !alert_message) {
        return res.status(400).json({
            status: "error",
            message: "client_id and alert_message are required"
        });
    }

    // Send successful response
    try {
        const ragResponse = await axios.post(
            `${process.env.PYTHON_RAG_URL}/retrieve`,
            {
                query: alert_message,
                client_id: client_id,
                top_k: 4
            }
        );

        res.status(200).json({
            status: "success",
            message: "Alert received and runbooks retrieved successfully",
            data: {
                client_id,
                alert_message,
                retrieval: ragResponse.data
            }
        });

    } catch (error) {
        console.error("RAG service error:", error.message);

        res.status(502).json({
            status: "error",
            message: "Could not retrieve runbooks from RAG service"
        });
    }

});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`OpsRanger backend running on port ${PORT}`);
});