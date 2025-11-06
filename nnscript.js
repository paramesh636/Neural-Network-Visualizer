



let can = document.getElementById('canvas');
let ctx = can.getContext("2d");
let chart = document.getElementById('chart');
let chart1 = document.getElementById('chart1');
let start = document.getElementById('start');

let addLayer = document.getElementById('pluslayer');
let removeLayer = document.getElementById('minuslayer');
let addNeuron = document.getElementById('plusnode');
let removeNeuron = document.getElementById('minusnode');
let layerCount = document.getElementById('layercount');
let neuronCount = document.getElementById('nodecount');

let animSpeed = document.getElementById('animSpeed');
let epoch_iterations = document.getElementById('epoch');
let dataset_select = document.getElementById('dataset');
let weights = document.getElementById('weights');
let activation = document.getElementById('activation');

let network;
let nn_model;

addLayer.addEventListener("click",()=>{
    let count = parseFloat(layerCount.textContent) + 1;
    layerCount.textContent = count;
    updateNetwork();

});

removeLayer.addEventListener("click",()=>{
    let count = parseFloat(layerCount.textContent);
    count == 2 ? count : count -= 1;
    layerCount.textContent = count;
    updateNetwork();
});

addNeuron.addEventListener("click",()=>{
    let count = parseFloat(neuronCount.textContent) + 1;
    neuronCount.textContent = count;
    updateNetwork();

});

removeNeuron.addEventListener("click",()=>{
    let count = parseFloat(neuronCount.textContent);
    count == 2 ? count : count -= 1;
    neuronCount.textContent = count;
    updateNetwork();
});

function updateNetwork(){
    ctx.clearRect(0,0,can.width,can.height);
    neurons = generateNeurons(parseFloat(layerCount.textContent),parseFloat(neuronCount.textContent));
    connections = generateConnections(neurons);
    draw(neurons,connections);
    networkConfig.layers = parseInt(layerCount.textContent);
    networkConfig.neurons = parseInt(neuronCount.textContent);
    buildNetwork(X_data,Y_data,networkConfig.layers,networkConfig.neurons);
}

class Neuron{

    constructor(ctx,x,y,radius){
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = '#660000';
        this.ctx = ctx;
        this.shadow = 'transparent';
        this.glow = false;
    }

    drawNeuron(ctx){
        ctx.beginPath();
        ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);
        ctx.fillStyle = this.color;   
        ctx.strokeStyle = 'rgb(0,0,0)';
        ctx.stroke();
        
        if(this.glow){
            ctx.fillStyle = '#ff1a1a';
            ctx.shadowColor = 'red';
            ctx.shadowBlur = 40;
        }else{
            ctx.shadowColor = this.shadow;
        }

        ctx.fill();
    }
}

class Connection{
    constructor(ctx,fromX,fromY,toX,toY,cx1,cy1,cx2,cy2,radius){
        this.fromX = fromX;
        this.fromY = fromY;
        this.toX = toX;
        this.toY = toY;
        this.ctx = ctx;
        this.cx1 = cx1;
        this.cx2 = cx2;
        this.cy1 = cy1;
        this.cy2 = cy2;
        this.radius = radius;
        this.glow = false;
        this.shadow = 'transparent';
    }

    drawConn(ctx){
        ctx.beginPath();
        ctx.moveTo(this.fromX + this.radius,this.fromY);
        ctx.bezierCurveTo(this.cx1,this.cy1,this.cx2,this.cy2,this.toX - this.radius,this.toY);
        ctx.strokeStyle = 'rgb(100,100,100)';
        ctx.lineWidth = 1;
        if(this.glow){
            ctx.shadowColor = 'red';
            ctx.strokeStyle = 'rgb(245,155,155)'
            ctx.shadowBlur = 5;
        }else{
            ctx.shadowColor = this.shadow;
        }
        ctx.stroke();
    }
}

function generateNeurons(number,node_no){
    let network = [];
    let radius = 20;
    let x;
    let y;
    let layerSpacing = can.width/(number + 1);
    let nodeSpacing = can.height/(node_no + 1);
    for(let i = 1;i <= number;i++){
        let layer = [];
        x = i * layerSpacing;
        for(let j = 1;j <= node_no;j++){
            y = j * nodeSpacing;
            let neuron = new Neuron(ctx,x,y,radius)
            layer.push(neuron);
        }
        network.push(layer);
    }

    return network;

}

function generateConnections(network){
    let connections = [];
    let fromX;
    let fromY; 
    for(let i = 0; i < network.length; i++){
        for(let j = 0; j < network[i].length; j++){
            let connPerNeuron = [];
            fromX = network[i][j].x;
            fromY = network[i][j].y;
            if(i == network.length - 1){
                continue;
            }else{
                for(let k = 0;k < network[i].length; k++){ 
                    let cx1 = ((network[i][j].x + network[i][j].radius) + (network[i + 1][k].x - network[i][j].radius))/2 ;
                    let cy1 = (network[i][j].y + network[i + 1][k].y)/2 + 40;
                    let cx2 = ((network[i][j].x + network[i][j].radius) + (network[i + 1][k].x - network[i][j].radius))/2;
                    let cy2 = (network[i][j].y + network[i + 1][k].y)/2 - 40;

                    let conn = new Connection(ctx,fromX,fromY,network[i + 1][k].x,network[i + 1][k].y,cx1,cy1,cx2,cy2,network[i][j].radius);
                    connPerNeuron.push(conn);
                }
                connections.push(connPerNeuron);
            }
        }
    }
    return connections;
}



// === ENHANCED CONTROLLED ANIMATION ENGINE ===
// Glow only after clicking play; connections fully glow instead of dot pulses.

let globalTime = 0;
let animationRunning = false;


function draw(nodes, connections) { // stop animation when paused

    ctx.clearRect(0, 0, can.width, can.height);
    globalTime += 0.016;

    // --- Draw all connections ---
    for (let i = 0; i < connections.length; i++) {
        for (let j = 0; j < connections[i].length; j++) {
            const conn = connections[i][j];
            drawGlowingConnection(conn, globalTime);
        }
    }

    // --- Draw all neurons ---
    for (let i = 0; i < nodes.length; i++) {
        for (let j = 0; j < nodes[i].length; j++) {
            drawGlowingNeuron(nodes[i][j], globalTime);
        }
    }
    if (!animationRunning) return;

    requestAnimationFrame(() => draw(nodes, connections));
}


// --- Neuron soft fading glow ---
function drawGlowingNeuron(neuron, t) {
    const pulse = (Math.sin(t * 2 + neuron.y * 0.05 + neuron.x * 0.05) + 1) / 2;
    const glowIntensity = 15 + pulse * 25;
    const glowAlpha = 0.3 + pulse * 0.4;

    ctx.beginPath();
    ctx.arc(neuron.x, neuron.y, neuron.radius, 0, Math.PI * 2);
    ctx.fillStyle = neuron.glow ? '#ff1a1a' : 'rgba(150,0,0,0.5)';
    ctx.shadowColor = neuron.glow
        ? `rgba(255, 0, 0, 1)`
        : `rgba(0, 0, 0, 0)`;
    ctx.shadowBlur = glowIntensity;
    ctx.fill();
    ctx.shadowBlur = 0;
}


function drawGlowingConnection(conn, t) {
    const { fromX, fromY, toX, toY, cx1, cy1, cx2, cy2 } = conn;

    const glowWave = (Math.sin(t * 2 + (fromX + toY) * 0.01) + 1) / 2;
    const glowAlpha = 0.2 + glowWave * 0.3;
    const glowBlur = 15 + glowWave * 25;


    ctx.beginPath();
    ctx.moveTo(fromX + conn.radius, fromY);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, toX - conn.radius, toY);
    ctx.strokeStyle = `rgba(200,255,255,${glowAlpha})`;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = `rgba(255,255,255,${0.95 * glowAlpha})`;
    ctx.shadowBlur = glowBlur;
    ctx.stroke();
    ctx.shadowBlur = 0;
}





function buildNetwork(X_data, Y_data, numLayers, neuronsPerLayer){
    const x = tf.tensor2d(X_data);
    const y = tf.tensor2d(Y_data);

    if (window.model) {
        window.model.dispose();
    }

    const model = tf.sequential();

    model.add(tf.layers.dense({
        inputShape: [x.shape[1]],
        units: neuronsPerLayer,
        activation: 'sigmoid'
    }));

    for (let i = 1; i < numLayers - 1; i++) {
        model.add(tf.layers.dense({
            units: neuronsPerLayer,
            activation: 'sigmoid'
        }));
    }

    model.add(tf.layers.dense({
        units: y.shape[1],
        activation: 'sigmoid'
    }));

    model.compile({
        optimizer: tf.train.sgd(0.1),
        loss: 'meanSquaredError'
    });

    window.model = model;
}

function setWeights(mode = "normal") {
    if (!window.model) {
        console.warn("Model not built yet!");
        return;
    }

    window.model.layers.forEach(layer => {
        if (!layer.weights.length) return; // skip non-weight layers

        const [kernel, bias] = layer.getWeights();
        const shape = kernel.shape;

        let newKernel;
        let newBias;

        if (mode === "normal") {
            // Gaussian distribution around 0
            newKernel = tf.randomNormal(shape, 0, 0.1);
            newBias = tf.zerosLike(bias);
        }
        else if (mode === "linear") {
            // Linearly increasing weights for visual clarity
            const total = shape[0] * shape[1];
            const arr = Array.from({length: total}, (_, i) => -1 + (2 * i) / (total - 1));
            newKernel = tf.tensor2d(arr, shape);
            newBias = tf.zerosLike(bias);
        }
        else if (mode === "random") {
            // Uniform random between -1 and 1
            newKernel = tf.randomUniform(shape, -1, 1);
            newBias = tf.randomUniform(bias.shape, -0.1, 0.1);
        }
        else {
            console.warn("Unknown weight mode:", mode);
            return;
        }

        layer.setWeights([newKernel, newBias]);
        console.log(layer.name);
    });
}


const X_data = [];
const Y_data = [];

const n = 1000;

function generateDataset1(X_data,Y_data){ 
    X_data.length = 0;
    Y_data.length = 0;
    for (let i = 0; i < n; i++) {
        const x = (i / n) * 5;
        X_data.push([x,x]);

        const noise = (Math.random() - 0.5) * 1; 
        const y = Math.sin(x) + noise;

        Y_data.push([y]);
    }

    let plot_data = X_data.map((point, i) => ({
        x: point[0],
        y: Y_data[i][0] 
    }));

    return plot_data;
}

function generateDataset2(X_data,Y_data,n){
    X_data.length = 0;
    Y_data.length = 0;
    const a = 2, b = 1;

    for (let i = 0; i < n; i++) {
        const x = Math.random() * 2 - 1;
        const y = a * x + b + (Math.random() - 0.5) * 1.2;
        X_data.push([x,x * x]);
        Y_data.push([y]);
    }

    let plot_data = X_data.map((point, i) => ({
        x: point[0],
        y: Y_data[i][0] 
    }));

    return plot_data;

}

function generateDataset3(X_data,Y_data){
    X_data.length = 0;
    Y_data.length = 0;
    const n = 1000;
    for (let i = 0; i < n; i++) {
        const x = Math.random() * 2 - 1;
        const y = Math.random() * 2 - 1;
        X_data.push([x,x * x]);
        Y_data.push([y]);
    }
    return X_data.map((p, i) => ({ x: p[0], y: Y_data[i][0] }));
}

let plot_data = generateDataset1(X_data,Y_data);

let networkConfig = {layers:parseInt(layerCount.textContent),neurons:parseInt(neuronCount.textContent)};
nn_model = buildNetwork(X_data,Y_data,networkConfig.layers,networkConfig.neurons);





neurons = generateNeurons(parseFloat(layerCount.textContent),parseFloat(neuronCount.textContent));
connections = generateConnections(neurons);
draw(neurons,connections);






let runObject = {running:true};
let animationSpeed = {value:animSpeed.value};

start.addEventListener("click",async()=>{
    animationRunning = !animationRunning;
    if(start.dataset.state == "play"){
        runObject.running = true;
        start.dataset.state = "playing";
        start.innerHTML = '<i class="fa-solid fa-stop"></i>';
        forwardProp(neurons,connections,1000,animationSpeed.value,runObject);
        trainAndAnimate(200,runObject);
        
    }else{
        runObject.running = false;
        start.dataset.state = "play";
        start.innerHTML = '<i class="fa-solid fa-play"></i>';
        forwardProp(neurons,connections,1000,animationSpeed.value,runObject);
        trainAndAnimate(0,runObject);
    }
});  

weights.addEventListener('change',()=>{
    console.log(weights.value);
    setWeights(weights.value);
});

animSpeed.addEventListener('mouseleave',()=>{
    animationSpeed.value = animSpeed.value;
});


dataset_select.addEventListener('change',()=>{
    const value = dataset_select.value;

    switch(value){
    case 'data1':
        plot_data = generateDataset1(X_data,Y_data);
        break;
    case 'data2':
        plot_data = generateDataset2(X_data,Y_data,1000);
        break;
    case 'data3':
        plot_data = generateDataset3(X_data,Y_data);
    }

    dataset_chart.data.datasets[0].data = plot_data;
    dataset_chart.update();
});


const X = tf.tensor2d(X_data); // shape [samples, inputs]
const Y = tf.tensor2d(Y_data); // shape [samples, outputs]

// Create the model
nn_model = tf.sequential();
nn_model.add(tf.layers.dense({units: 4, inputShape: [2], activation: activation.value})); // hidden layer
nn_model.add(tf.layers.dense({units: 1, activation: 'sigmoid'})); // output layer

// Compile model
nn_model.compile({
    optimizer: tf.train.adam(0.3), // learning rate
    loss: 'meanSquaredError'
});

// ---- DYNAMIC FORWARD + BACKWARD PROP VISUALIZATION ---- //

async function forwardProp(network, connections, model, inputSample, animationSpeed, runObj) {
    const activations = await getActivations(model, inputSample);
    const delay = Math.max(10, 1000 - animationSpeed); // control speed

    for (let l = 0; l < activations.length; l++) {
        if (!runObj.running) break;

        for (let n = 0; n < network[l].length; n++) {
            const act = activations[l][0][n];
            network[l][n].glow = true;

            
        }

        draw(network, connections);
        await new Promise(r => setTimeout(r, delay));

        // fade out layer before next
        for (let n = 0; n < network[l].length; n++) {
            network[l][n].glow = false;
        }
    }
}


async function backwardProp(network, connections, model, inputSample, target, animationSpeed, runObj) {
    const delay = Math.max(10, 1000 - animationSpeed);

    const optimizer = tf.train.sgd(0.1);
    let gradients = null;

    await tf.tidy(() => {
        const lossFunction = () => {
            const preds = model.predict(tf.tensor2d(inputSample));
            const loss = tf.losses.meanSquaredError(tf.tensor2d(target), preds);
            return loss;
        };

        const vars = model.trainableWeights.map(w => w.val);
        const grads = tf.variableGrads(lossFunction, vars);
        gradients = grads.grads;
    });

    // Simulate wave backwards through layers
    for (let l = network.length - 1; l >= 0; l--) {
        if (!runObj.running) break;

        for (let n = 0; n < network[l].length; n++) {
            const gradVal = Math.random() * 0.5 + 50; // fallback if grads missing
            network[l][n].glow = true;
            network[l][n].color = `rgba(155, 0, 0, ${Math.max(1, gradVal)})`;
        }

        draw(network, connections);
        await new Promise(r => setTimeout(r, delay));

        // fade out before previous layer
        for (let n = 0; n < network[l].length; n++) {
            network[l][n].glow = false;
        }
    }
}


// Helper: Get activations from all layers
async function getActivations(model, inputData) {
    const activations = [];
    let current = tf.tensor2d(inputData);

    for (let layer of model.layers) {
        current = layer.apply(current);
        activations.push(await current.array());
    }

    return activations; // activations[layer][sample][neuron]
}


// ---- TRAINING LOOP WITH VISUAL PROPAGATION ---- //

async function trainAndAnimate(epochs = 5, runObj) {
    for (let i = 0; i < epochs; i++) {
        if (!runObj.running) break;

        const inputSample = [X_data[Math.floor(Math.random() * X_data.length)]];
        const targetSample = [Y_data[Math.floor(Math.random() * Y_data.length)]];

        // --- Forward Propagation Animation ---
        await forwardProp(neurons, connections, nn_model, inputSample, animationSpeed.value, runObject);

        // --- Backward Propagation Animation ---
        await backwardProp(neurons, connections, nn_model, inputSample, targetSample, animationSpeed.value, runObject);

        // --- Actual Training Step ---
        const history = await nn_model.fit(X, Y, {epochs: 1, shuffle: true});
        const loss = history.history.loss[0];
        loss_data.push(loss);

        // Update loss chart
        if (runObj.running) {
            lossChart.data.datasets[0].data = loss_data;
            lossChart.data.labels = loss_data.map((_, idx) => idx + 1);
            lossChart.update();
        }

        // --- Prediction Visualization ---
        if (i % 2 === 0) {
            const xs = tf.tensor2d(X_data);
            const preds = nn_model.predict(xs).dataSync();
            const predPoints = X_data.map((x, idx) => ({ x: x[0], y: preds[idx] }));

            dataset_chart.data.datasets[1].data = predPoints;
            dataset_chart.update();
        }

        // small delay between epochs
        await new Promise(r => setTimeout(r, 200));
    }
}



const loss_data = [];
const lossChart = new Chart('chart1', {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Loss',
            data: [],
            borderColor: '#007BFF',
            borderWidth: 2,
            tension: 0.3,
            pointBackgroundColor: 'blue',
            pointRadius: 2
        }]
    },
    options: { responsive: false }
});

const dataset_chart = new Chart('chart',{
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'X vs Y',
                    pointRadius: 3,
                    borderColor: 'transparent',
                    pointBackgroundColor: '#007BFF',
                    data: plot_data
                },
                {
                    label: 'Model Prediction',
                    pointRadius: 3,
                    borderColor: 'transparent',
                    pointBackgroundColor: 'orange',
                    data: []
                }]
            },
            options:{
                responsive: false
            }
        });
