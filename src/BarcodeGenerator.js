import React, { useRef, useState } from "react";
import Barcode from "react-barcode";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import { amiriFont } from "./Amiri-Regular-normal"; // ✅ use the font JS file

const BarcodeGenerator = () => {
  const barcodeRef = useRef(null);
  const [name, setName] = useState("");
  const [barcodeValue, setBarcodeValue] = useState("");

  const generateBarcodeNumber = (input) => {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash % 1000000).toString().padStart(6, "0");
  };

  const isArabic = (text) => /[\u0600-\u06FF]/.test(text);

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setName(newName);
    setBarcodeValue(generateBarcodeNumber(newName));
  };

  const handleDownloadPDF = async () => {
    if (!barcodeRef.current) return;

    const dataUrl = await toPng(barcodeRef.current, { cacheBust: true });
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });

    // ✅ Register Arabic font
    pdf.addFileToVFS("Amiri-Regular-normal.ttf", amiriFont);
    pdf.addFont("Amiri-Regular-normal.ttf", "Amiri", "normal");
    pdf.setFont("Amiri");

    const imgWidth = 200;
    const imgHeight = 100;
    const x = (pdf.internal.pageSize.getWidth() - imgWidth) / 2;
    const y = 150;

    pdf.setFontSize(16);

    if (isArabic(name)) {
      pdf.text(`الاسم: ${name}`, 550, 60, { align: "right" });
      pdf.text(`رقم الباركود: ${barcodeValue}`, 550, 80, { align: "right" });
    } else {
      pdf.setFont("Times", "bold");
      pdf.text(`Name: ${name}`, 40, 60);
      pdf.setFont("Times", "normal");
      pdf.text(`Barcode Number: ${barcodeValue}`, 40, 80);
    }

    pdf.addImage(dataUrl, "PNG", x, y, imgWidth, imgHeight);
    pdf.save(`${name}_barcode.pdf`);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Barcode Generator (Arabic / English)</h2>

      <input
        type="text"
        value={name}
        onChange={handleNameChange}
        placeholder="Enter name / أدخل الاسم"
        style={{
          padding: "10px",
          width: "300px",
          marginBottom: "20px",
          fontSize: "16px",
          textAlign: "center",
        }}
      />

      <div ref={barcodeRef} style={{ display: "inline-block", marginBottom: "20px" }}>
        <Barcode value={barcodeValue} format="CODE128" />
      </div>

      <p style={{ fontSize: "18px" }}>
        Generated Number: <b>{barcodeValue}</b>
      </p>

      <button
        onClick={handleDownloadPDF}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: "pointer",
          backgroundColor: "#2196F3",
          color: "white",
          border: "none",
          borderRadius: "5px",
        }}
      >
        Download as PDF
      </button>
    </div>
  );
};

export default BarcodeGenerator;