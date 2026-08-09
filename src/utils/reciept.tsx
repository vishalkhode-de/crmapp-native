import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

import type { Payment, Student, Batch, Tutor } from '@/data/mockDB';

interface ReceiptData {
  payment: Payment;
  student: Student;
  batch: Batch;
  tutor: Tutor;
}

export async function generateReceiptPDF(data: ReceiptData): Promise<void> {
  const html = buildReceiptHTML(data);
  try {
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
  } catch (err) {
    console.error('Error generating receipt', err);
    Alert.alert('Error', 'Unable to generate receipt PDF');
  }
}

function buildReceiptHTML(data: ReceiptData): string {
  const { payment, student, batch, tutor } = data;
  const receiptNo = payment.invoice_no || `REC-${payment.id}`;
  const date = payment.paid_date
    ? new Date(payment.paid_date).toLocaleDateString('en-US', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        day: 'numeric', month: 'long', year: 'numeric',
      });

  const escapeHTML = (value: unknown) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

  const academyName = escapeHTML(tutor.academy_name);
  const tutorName = escapeHTML(tutor.name);
  const tutorEmail = escapeHTML(tutor.email);
  const studentName = escapeHTML(student.name);
  const sportType = escapeHTML(batch.sport_type);
  const batchTitle = escapeHTML(batch.title);
  const paymentMethod = escapeHTML(payment.method ?? 'N/A');
  const safeReceiptNo = escapeHTML(receiptNo);
  const safeDate = escapeHTML(date);
  const amount = Number(payment.amount || 0).toLocaleString('en-IN');

  return `
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
    </head>
    <body style="margin:0; padding:0; display:flex; justify-content:center;">
    <div
      style="
        width: 100%; max-width: 420px;
        background:#ffffff; color:#121212;
        font-family:Arial, Helvetica, sans-serif;
      "
    >
      <div style="background:#121212; color:#ffffff; padding:30px 28px;">
        <div style="font-size:21px; font-weight:700; line-height:1.3;">${academyName}</div>
        <div style="margin-top:5px; font-size:12px; color:#888888;">Official Payment Receipt</div>
        <div style="margin-top:16px; font-size:11px; color:#ccff00; font-weight:700; letter-spacing:1px;">${safeReceiptNo}</div>
      </div>
      <div style="position:relative; padding:28px;">
        <div style="position:absolute; left:50%; top:50%; transform:translate(-50%, -50%) rotate(-25deg); font-size:58px; font-weight:900; letter-spacing:4px; color:rgba(204,255,0,0.08); white-space:nowrap;">PAID</div>
        <div style="position:relative; z-index:2;">
          ${receiptRow('Receipt Number', safeReceiptNo)}
          ${receiptRow('Date', safeDate)}
          ${receiptRow('Student Name', studentName)}
          ${receiptRow('Sport / Batch', `${sportType} · ${batchTitle}`)}
          ${receiptRow('Payment Method', paymentMethod)}
          <div style="margin-top:22px; padding:22px; border-radius:14px; background:#f8f8f8; text-align:center;">
            <div style="font-size:10px; color:#999999; font-weight:600; text-transform:uppercase; letter-spacing:1.2px;">Amount Paid</div>
            <div style="margin-top:6px; font-size:32px; font-weight:900; color:#121212;">₹${amount}</div>
            <div style="display:inline-block; margin-top:12px; padding:5px 18px; border-radius:20px; background:#ccff00; color:#121212; font-size:10px; font-weight:800; letter-spacing:1px;">PAID</div>
          </div>
        </div>
      </div>
      <div style="padding:20px 28px 28px; border-top:1px solid #eeeeee; text-align:center;">
        <div style="font-size:10px; line-height:1.6; color:#aaaaaa;">This is a computer-generated receipt and does not require a physical signature.</div>
        <div style="margin-top:8px; font-size:12px; color:#444444; font-weight:700;">${tutorName}</div>
        <div style="margin-top:2px; font-size:10px; color:#aaaaaa;">${tutorEmail}</div>
      </div>
    </div>
    </body>
    </html>
  `;
}

function receiptRow(label: string, value: string): string {
  return `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:20px; padding:13px 0; border-bottom:1px solid #eeeeee;">
      <span style="color:#999999; font-size:13px;">${label}</span>
      <span style="color:#222222; font-size:13px; font-weight:600; text-align:right; word-break:break-word;">${value}</span>
    </div>
  `;
}