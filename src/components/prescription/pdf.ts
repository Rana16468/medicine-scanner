import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

// A copy outside the modal keeps the A4 layout identical on phones and desktops.
const mountCopy = async (node: HTMLElement, id: string) => {
  const root = document.createElement("div");
  root.id = id;
  root.appendChild(node.cloneNode(true));
  document.body.appendChild(root);
  await document.fonts.ready;
  await Promise.all(Array.from(root.querySelectorAll("img"), (img) => img.decode().catch(() => undefined)));
  return root;
};

export async function downloadSheet(node: HTMLElement, fileName: string) {
  const root = await mountCopy(node, "capture-root");
  try {
    const canvas = await html2canvas(root.firstElementChild as HTMLElement, { scale: 2, backgroundColor: "#ffffff", windowWidth: 1200 });
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const image = canvas.toDataURL("image/jpeg", 0.95);
    const height = (canvas.height * 210) / canvas.width;
    for (let top = 0; top < height - 1; top += 297) {
      if (top > 0) pdf.addPage();
      pdf.addImage(image, "JPEG", 0, -top, 210, height);
    }
    pdf.save(`${fileName.replace(/[\\/:*?"<>|\s]+/g, "-")}.pdf`);
  } finally {
    root.remove();
  }
}

export async function printSheet(node: HTMLElement) {
  document.getElementById("print-root")?.remove();
  const root = await mountCopy(node, "print-root");
  window.addEventListener("afterprint", () => root.remove(), { once: true });
  window.print();
}
