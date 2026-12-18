export async function receipt(x) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  doc.setTextColor(7, 93, 72).setFontSize(23).text("Bechedaw.com", 20, 25);
  doc.setTextColor(28, 47, 43).setFontSize(14).text("Payment receipt", 20, 42);
  doc
    .setFontSize(11)
    .text(
      doc.splitTextToSize(
        [
          "Order " + x._id,
          new Date(x.createdAt).toLocaleString(),
          x.title,
          "Seller: " + x.seller,
          "Buyer: " + x.buyer,
          "Amount paid: BDT " + x.amount,
          x.payment.method + " / " + x.payment.transactionId,
        ].join("\n\n"),
        165,
      ),
      20,
      60,
    );
  doc.save("receipt-" + x._id + ".pdf");
}
