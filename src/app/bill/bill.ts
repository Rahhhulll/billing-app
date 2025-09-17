import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-bill',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bill.html',
  styleUrls: ['./bill.scss']
})
export class Bill {
  billForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.billForm = this.fb.group({
      customerName: ['', Validators.required],
      date: ['', Validators.required],
      items: this.fb.array([])
    });


  }

  get items(): FormArray {
    return this.billForm.get('items') as FormArray;
  }


  addItem() {
    const itemForm = this.fb.group({
      product: ['', Validators.required],
      price: [0, Validators.required],
      quantity: [1, Validators.required]
    });
    this.items.push(itemForm);
  }


  removeItem(index: number) {
    this.items.removeAt(index);
  }

 
  getTotal(): number {
    return this.items.controls.reduce((sum, item: any) => {
      return sum + (item.value.price * item.value.quantity);
    }, 0);
  }


  onSubmit() {
    console.log("Bill Data:", this.billForm.value);
  }

  generatePDF() {
  const doc = new jsPDF();

 
  doc.setFontSize(18);
  doc.text('Customer Bill', 14, 22);

 
  doc.setFontSize(12);
  doc.text(`Customer: ${this.billForm.value.customerName}`, 14, 35);
  doc.text(`Date: ${this.billForm.value.date}`, 14, 42);


  const tableData = this.items.controls.map((item: any) => [
    item.value.product,
    item.value.price,
    item.value.quantity,
    item.value.price * item.value.quantity
  ]);

  autoTable(doc, {
    head: [['Product', 'Price', 'Qty', 'Total']],
    body: tableData,
    startY: 50
  });


  const finalY = (doc as any).lastAutoTable.finalY || 50;
  doc.text(`Grand Total: ${this.getTotal()}`, 14, finalY + 10);


  doc.save('bill.pdf');
}
}
