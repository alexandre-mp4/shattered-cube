import {
    connectSmartCube,
    type SmartCubeConnection,
    type SmartCubeEvent
} from 'smartcube-web-bluetooth';

const button_conn = document.getElementById("connect-cube");
const button_disc = document.getElementById("disconnect-cube");
let conn: SmartCubeConnection | null = null;

if (button_conn) {

  button_conn.onclick = async () => {

    if (conn != null) {
      console.log("connexion déjà effectuée");
      return;
    }

    try {
      console.log("début");
      
      // Connect to any supported smart cube
      conn = await connectSmartCube();
        
      conn.events$.subscribe((event: SmartCubeEvent) => {
        if (event.type === "FACELETS") {
          console.log("Cube facelets state", event.facelets);
        } else if (event.type === "MOVE") {
          console.log("Cube move", event.move, "face", event.face, "direction", event.direction);
        } else if (event.type === "GYRO") {
                //console.log("Cube orientation quaternion", event.quaternion);
        } else if (event.type === "BATTERY") {
          console.log("Battery level", event.batteryLevel);
        } else if (event.type === "DISCONNECT") {
          console.log("disconnetion");
          conn = null;
        }
      });

      // Request current facelets / battery if supported
      if (conn.capabilities.facelets) {
        await conn.sendCommand({ type: "REQUEST_FACELETS" });
      }
      if (conn.capabilities.battery) {
        await conn.sendCommand({ type: "REQUEST_BATTERY" });
      }

      console.log("fini", conn);
    } catch (error) {
      console.error("Error connecting to smart cube:", error);
    }
  };
}

if (button_disc) {
  button_disc.onclick = async () => {
    try {
      if (conn) {
        await conn.disconnect();
      }
    } catch (error) {
      console.error("Error disconnecting smart cube:", error);
    }
  };
}

