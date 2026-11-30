// let regionData;
let stationData;
let stations = [];
let maxBikeCapac = 1;

let logo;
// let streetMap;
// let hover = null;
// let regions = 'https://gbfs.lyft.com/gbfs/2.3/bkn/en/system_regions.json';
// let stations = 'https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_information.json';

let lonMin = -74.05;
let lonMax = -73.90;
let latMin = 40.63;
let latMax = 40.85;

async function setup() {
    streetMap = await loadImage('assets/nyc_map.jpg');
    logo = await loadImage('assets/citibike_logo.png');
    
    // stationData = await loadJSON('https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_information.json');
    // console.log("JSON loaded: ", stationData);

    let [locationData, statusData] = await Promise.all([
        loadJSON('https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_information.json'),
        loadJSON('https://gbfs.lyft.com/gbfs/2.3/bkn/en/station_status.json')
    ])
    
    let cWidth = windowWidth;
    let aspectRatio = streetMap.height / streetMap.width;
    let cHeight = cWidth * aspectRatio;

    createCanvas(cWidth, cHeight);
    colorMode(HSB, 360, 100, 100, 100);

    let statusLookup = {};
    if(statusData && statusData.data && statusData.data.stations) {
        for(let s of statusData.data.stations) {
            statusLookup[s.station_id] = s;
        }
    }

    if(locationData && locationData.data && locationData.data.stations) {
        let rawStations = locationData.data.stations;
        for(let i = 0; i < rawStations.length; i++) {
            let st = rawStations[i];
            let stStatus = statusLookup[st.station_id];

            if(stStatus && st.capacity > 0) {
                let available = stStatus.num_bikes_available || 0;
                let usageRatio = 1 - (available / st.capacity);

                stations.push({
                    name: st.name,
                    lon: st.lon, lat: st.lat,
                    capac: st.capacity, usage: constrain(usageRatio, 0, 1)
                });
            }
        }
    }
    // if(stationData && stationData.data && stationData.data.stations) {
    //     stations = stationData.data.stations;
    //     // console.log("stations populated! count: ", stations.length);
    //     for(let i = 0; i < stations.length; i++) {
    //         maxBikeCapac = max(maxBikeCapac, stations[i].capacity || 0);
    //     }
    // }

    // image(map, 0, 0, width, height);
    
    // if (stations.length > 0) {
    //     console.log("first station: ", stations[0]);
    //     console.log("name: ",stations[0].name);
    //     console.log("capacity: ", stations[0].capacity);
    // }

    // console.log("data: ", stationData);
    // console.log("station array: ", stations);
}

function draw() {
    background(240, 40, 12);

    let hover = null;
    let hoverX = 0;
    let hoverY = 0;
    // console.log("stations defined?", stations ? stations.length: "no data yet");
    if(stations.length > 0) {
        blendMode(ADD);

        for(let i = 0; i < stations.length; i++) {
            let st = stations[i];

            let hue = map(st.usage, 0, 1, 190, 360);
            let dot = map(st.usage, 0, 1, 2.5, 9);

            let x = map(st.lon, lonMin, lonMax, 50, width - 50);
            let y = map(st.lat, latMin, latMax, height - 50, 50);

            let d = dist(mouseX, mouseY, x, y);
            if(d < 8) {
                hover = st;
                hoverX = x;
                hoverY = y;
            }
            // console.log("X: ", x, "Y: ", y);

            fill(hue, 95, 100, 80);
            noStroke();
            ellipse(x, y, dot, dot);
        }
        blendMode(BLEND);

        if(hover) {
            stroke(60, 100, 100);
            strokeWeight(2);
            fill(0, 100, 100, 50);
            ellipse(hoverX, hoverY, 10, 10);

            noStroke();
            textSize(12);
            let boxW = textWidth(hover.name) + 16;
            let boxH = 24;

            let boxX = constrain(mouseX + 10, 10, width - boxW - 10);
            let boxY = constrain(mouseY - 25, 10, height - boxH - 10);

            fill(240, 30, 20, 95);
            rect(boxX, boxY, boxW, boxH, 4);

            fill(255);
            textAlign(LEFT, CENTER);
            text(hover.name, boxX + 8, boxY + boxH / 2);
        }

        let ratio = logo.height / logo.width;
        image(logo, 35, 50, 110, 110 * ratio);

        noStroke();
        fill(240, 30, 20, 85);
        rect(20, 98, 140, 50, 6);

        fill(190, 95, 100);
        ellipse(32, 113, 3, 3);

        fill(360, 95, 100);
        ellipse(32, 131, 7, 7);

        fill(0, 0, 100);
        textSize(11);
        textAlign(LEFT, CENTER);
        text("Low Activity", 44, 113);
        text("High Activity", 44, 131);

        // for(let i = 0; i < Math.min(100, stations.length); i++) {
        //     // let st = stations[i];
        //     let capac = st.capacity || 0;

        //     let alpha = map(capac, 0, maxBikeCapac, 20, 255);

        //     let x = map(st.lon, -74.05, -73.90, 50, width - 50);
        //     let y = map(st.lat, 40.65, 40.85, height - 50, 50);

        //     fill(100, 220, 255, alpha);
        //     noStroke();
        //     ellipse(x, y, 6, 6);
        // }
        // blendMode(BLEND);
    }
}
