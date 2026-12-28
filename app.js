"use strict";
const $ = (id) => document.getElementById(id);
const money = (p) =>
  (p / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
const form = document.querySelector("form");
function render() {
  const n = Number($("people").value),
    bill = Math.round(Number($("bill").value) * 100),
    rate = Number($("tip").value),
    tip = Math.round((bill * rate) / 100),
    total = bill + tip;
  $("minus").disabled = n <= 1;
  $("plus").disabled = n >= 200;
  for (let b of $("tips").children)
    b.setAttribute("aria-pressed", parseInt(b.textContent) === rate);
  $("copy").textContent = "Copy split";
  $("copy").disabled = !form.checkValidity();
  if ($("copy").disabled) {
    for (let id of ["base", "extra", "total", "each", "others"])
      $(id).textContent = "";
    $("who").textContent =
      "Enter a positive bill, 0–100% tip and 1–200 people.";
    return;
  }
  const remainder = total % n,
    share = Math.floor(total / n);
  $("base").textContent = money(bill);
  $("extra").textContent = money(tip);
  $("total").textContent = money(total);
  function label(k) {
    return k === 1 ? "1 person pays" : k + " people pay";
  }
  $("who").textContent =
    label(n - remainder) + (n - remainder > 1 ? " each" : "");
  $("each").textContent = money(share);
  $("others").textContent = remainder
    ? label(remainder) + " " + money(share + 1) + (remainder > 1 ? " each" : "")
    : "";
}
form.onsubmit = (e) => e.preventDefault();
form.oninput = render;
for (let b of $("tips").children)
  b.onclick = () => {
    $("tip").value = parseInt(b.textContent);
    render();
  };
$("minus").onclick = () => {
  $("people").stepDown();
  render();
};
$("plus").onclick = () => {
  $("people").stepUp();
  render();
};
$("copy").onclick = async () => {
  const msg =
    "Total " +
    $("total").textContent +
    "\n" +
    $("who").textContent +
    " " +
    $("each").textContent +
    "\n" +
    $("others").textContent;
  try {
    await navigator.clipboard.writeText(msg);
    $("copy").textContent = "Copied ✓";
  } catch {
    prompt("Copy this split", msg);
  }
};
render();
