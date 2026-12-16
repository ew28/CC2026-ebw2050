/*
TERMINAL COMMANDS TO RUN:
cd final
node server.js
*/

const express = require('express');
const cors = require('cors');
const dgram = require('dgram');

const app = express();
const udpClient = dgram.createSocket('udp4');

app.use(cors());
app.use(express.json());

const BULB_IP = "192.168.1.29"; // run in terminal: "arp -a" to find IP address, ping *IP ADDRESS* if multiple
const BULB_PORT = 4003;

// receive RGB values from p5.js and send command to light
app.post('/set-color', (req, res) => {
    const { r, g, b } = req.body;
    console.log(`Received RGB from p5: (${r}, ${g}, ${b})`);

    // Send command to light to set color
    const turnOnCommand = JSON.stringify({
        msg: { cmd: "turn", data: { value: 1 } }
    });
    udpClient.send(turnOnCommand, 0, turnOnCommand.length, BULB_PORT, BULB_IP);

    // Send color command to light
    const colorCommand = JSON.stringify({
        msg: {
            cmd: "colorwc",
            data: {
                color: { r: r, g: g, b: b },
                colorTemInKelvin: 0
            }
        }
});

// Send the color command to light
udpClient.send(colorCommand, 0, colorCommand.length, BULB_PORT, BULB_IP, (err) => {
        if (err) {
            console.error("Error sending UDP command:", err);
            res.status(500).json({ status: "error", message: err.message });
        }
            console.log(`Light updated to RGB(${r}, ${g}, ${b})`);
            res.json({ status: "success", r, g, b });
    });
});

app.listen(3000, () => {
    console.log("Node.js Server listening on http://localhost:3000");
});