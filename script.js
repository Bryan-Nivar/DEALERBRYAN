document.addEventListener("DOMContentLoaded", () => {

let vehiclesData = [];
let cart = [];

const productsContainer = document.getElementById("productsContainer");
const loadingSpinner = document.getElementById("loadingSpinner");
const searchInput = document.getElementById("searchInput");

async function loadVehicles(){
try{
const response = await fetch("https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json");
vehiclesData = await response.json();
displayVehicles(vehiclesData);
loadingSpinner.style.display="none";
return true;
}catch(error){
productsContainer.innerHTML="<p>Error cargando vehículos</p>";
return false;
}
}

function displayVehicles(data){
productsContainer.innerHTML="";
data.forEach(vehicle=>{
const col=document.createElement("div");
col.className="col-md-4 mb-4";

col.innerHTML=`
<div class="card h-100">
<img src="${vehicle.imagen}" class="card-img-top" loading="lazy">
<div class="card-body d-flex flex-column">
<h5>${vehicle.marca} ${vehicle.modelo}</h5>
<p>${vehicle.categoria}</p>
<p>$${vehicle.precio_venta.toLocaleString()}</p>
<button class="btn btn-primary mt-auto addToCartBtn" data-codigo="${vehicle.codigo}">Añadir</button>
</div>
</div>
`;

productsContainer.appendChild(col);
});

addAddToCartListeners();
}

function filterVehicles(){
const text=searchInput.value.toLowerCase();
const filtered=vehiclesData.filter(v =>
v.marca.toLowerCase().includes(text) ||
v.modelo.toLowerCase().includes(text) ||
v.categoria.toLowerCase().includes(text)
);
displayVehicles(filtered);
}

function addAddToCartListeners(){
document.querySelectorAll(".addToCartBtn").forEach(btn=>{
btn.addEventListener("click",()=>{
const codigo=parseInt(btn.dataset.codigo);
const vehicle=vehiclesData.find(v=>v.codigo===codigo);
showQuantityModal(vehicle);
});
});
}

function showQuantityModal(vehicle){
const modal=new bootstrap.Modal(document.getElementById("quantityModal"));
modal.show();

document.getElementById("addToCartBtn").onclick=()=>{
const qty=parseInt(document.getElementById("quantityInput").value);
if(qty>0){
addItemToCart(vehicle,qty);
modal.hide();
}
};
}

function addItemToCart(vehicle,quantity){
const existing=cart.find(item=>item.codigo===vehicle.codigo);
if(existing){
existing.quantity+=quantity;
}else{
cart.push({
codigo:vehicle.codigo,
marca:vehicle.marca,
modelo:vehicle.modelo,
precio:vehicle.precio_venta,
quantity:quantity
});
}
updateCartUI();
}

function updateCartUI(){
const cartItems=document.getElementById("cartItems");
cartItems.innerHTML="";
let total=0;
let count=0;

cart.forEach(item=>{
const subtotal=item.precio*item.quantity;
total+=subtotal;
count+=item.quantity;

cartItems.innerHTML+=`<p>${item.marca} ${item.modelo} x${item.quantity} - $${subtotal.toLocaleString()}</p>`;
});

document.getElementById("cartTotal").textContent=total.toLocaleString();
document.getElementById("cartCount").textContent=count;
}

document.getElementById("processPaymentBtn").addEventListener("click",()=>{
alert("Pago exitoso");
generateInvoice();
cart=[];
updateCartUI();
});

function generateInvoice(){
const {jsPDF}=window.jspdf;
const doc=new jsPDF();

doc.text("Factura GarageOnline",10,10);
let y=20;
cart.forEach(item=>{
doc.text(`${item.marca} ${item.modelo} x${item.quantity}`,10,y);
y+=10;
});
doc.save("factura.pdf");
}

searchInput.addEventListener("input",filterVehicles);

loadVehicles().then(()=>runTests());

function runTests(){
console.log("Testing iniciado");

console.log(vehiclesData.length>0 ? "loadVehicles PASSED ✅":"loadVehicles FAILED ❌");

addItemToCart(vehiclesData[0],1);
console.log(cart.length===1 ? "addItemToCart PASSED ✅":"addItemToCart FAILED ❌");

updateCartUI();
console.log(document.getElementById("cartCount").textContent==="1" ? "updateCartUI PASSED ✅":"updateCartUI FAILED ❌");

console.log("Testing finalizado");
}

});