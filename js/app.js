let tempPatientData = {};

// 1. SISTEM FORM PENDAFTARAN & ENGINE REDIRECT TIKET
function validateStep1() {
  const nama = document.getElementById("nama").value.trim();
  const nik = document.getElementById("nik").value.trim();
  const hp = document.getElementById("hp").value.trim();
  const jk = document.getElementById("jk").value;
  const alamat = document.getElementById("alamat").value.trim();

  if (!nama || !nik || !hp || !alamat) {
    alert("Mohon isi seluruh formulir pasien di Step 1!");
    return;
  }

  tempPatientData = { nama, nik, hp, jk, alamat };
  document.getElementById("step-1").classList.add("hidden");
  document.getElementById("step-2").classList.remove("hidden");
}

function backToStep1() {
  document.getElementById("step-2").classList.add("hidden");
  document.getElementById("step-1").classList.remove("hidden");
}

function handleLayananChange() {
  const layanan = document.getElementById("layanan").value;
  document.getElementById("jalur-dokter").classList.toggle("hidden", layanan !== "dokter");
  document.getElementById("jalur-periksa").classList.toggle("hidden", layanan === "dokter");
}

function savePendaftaran() {
  const layanan = document.getElementById("layanan").value;
  const patients = JSON.parse(localStorage.getItem("patients") || "[]");
  const now = new Date();

  const formatTgl = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  let itemLab = "-";
  let dokter = "-";
  let jadwal = "-";

  if (layanan === "dokter") {
    dokter = document.getElementById("dokter").value;
    jadwal = document.getElementById("jadwal").value;
  } else {
    let checkedTests = [];
    document.querySelectorAll("#jalur-periksa input[type=checkbox]:checked").forEach((cb) => {
      checkedTests.push(cb.value);
    });

    if (checkedTests.length === 0) {
      alert("Pilih minimal satu item pengujian laboratorium!");
      return;
    }
    itemLab = checkedTests.join("; ");
  }

  const totalHariIni = patients.filter(p => p.tanggal === formatTgl).length;
  const noAntrian = totalHariIni + 1;

  const record = {
    reg: "CHILYA-" + now.getTime(),
    antrian: noAntrian,
    nama: tempPatientData.nama,
    nik: tempPatientData.nik,
    hp: tempPatientData.hp,
    jk: tempPatientData.jk,
    alamat: tempPatientData.alamat,
    layanan: layanan === "dokter" ? "Sesi Konsultasi Dokter" : "Pemeriksaan Lab Mandiri",
    dokter: dokter,
    jadwal: jadwal,
    pemeriksaan: itemLab,
    tanggal: formatTgl
  };

  patients.push(record);
  localStorage.setItem("patients", JSON.stringify(patients));
  localStorage.setItem("current_ticket", JSON.stringify(record));
  
  // Membuka langsung berkas tiket di folder root hosting internet
  location.href = "tiket.html";
}

function loadTiketPage() {
  const record = JSON.parse(localStorage.getItem("current_ticket"));
  if (!record) {
    document.getElementById("ticket-content").innerHTML = `<p style='color:#f43f5e; text-align:center; padding:20px; font-weight:600;'>⚠️ Antrian tiket kosong.</p>`;
    return;
  }

  const parts = record.tanggal.split("-");
  const tanggalDisplay = `${parts[2]}/${parts[1]}/${parts[0]}`;

  // DESAIN STRUK TIKET BARU: PREMIUM SAPPHIRE LOOK (TANPA LOGO GAMBAR PECAH)
  document.getElementById("ticket-content").innerHTML = `
        <div style="text-align:center; border-bottom: 2px dashed #cbd5e1; padding-bottom: 15px; margin-bottom: 15px;">
            <div style="font-size: 2.5rem; margin-bottom: 5px;">🧬</div>
            <h3 style="color:#2563eb; margin:0; font-size: 1.5rem; letter-spacing:0.5px;">CHILYA CLINICAL LAB</h3>
            <p style="margin:4px 0 0 0; font-size:0.85rem; color:#64748b;">Sistem Antrian Elektronik Klinik</p>
        </div>
        <div class="ticket-queue" style="margin:15px 0; padding:20px; border-radius:12px; text-align:center;">
            <span style="font-size:0.85rem; color:#1e40af; font-weight:600; text-transform:uppercase; display:block; letter-spacing:0.5px;">Nomor Antrian Pasien</span>
            <span style="font-size:4rem; font-weight:800; color:#2563eb; display:block; line-height:1.1; margin-top:5px;">${record.antrian}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px; font-size:0.92rem; color:#334155; padding: 5px 10px;">
            <div><strong>No Registrasi:</strong> <span style="font-family:monospace; color:#0f172a;">${record.reg}</span></div>
            <div><strong>Waktu Cetak:</strong> ${tanggalDisplay}</div>
            <hr style="border:none; border-top:1px solid #f1f5f9;">
            <div><strong>Nama Pasien:</strong> ${record.nama}</div>
            <div><strong>NIK KTP:</strong> ${record.nik}</div>
            <div><strong>No Telepon:</strong> ${record.hp}</div>
            <div><strong>Jenis Layanan:</strong> ${record.layanan}</div>
            ${record.dokter !== "-" ? `<div><strong>Dokter Spesialis:</strong> ${record.dokter} (${record.jadwal})</div>` : ""}
            <div><strong>Daftar Uji Lab:</strong> <span style="color:#4f46e5; font-weight:500;">${record.pemeriksaan}</span></div>
        </div>
    `;
}

function cetakTiketPDF() {
  window.print();
}

// 2. BACKEND DASHBOARD ADMIN MANAGEMENT
function loginAdmin() {
  if (document.getElementById("u").value === "chilyalab" && document.getElementById("p").value === "060120") {
    location.href = "dashboard.html";
  } else {
    alert("Kredensial Otoritas Admin Salah!");
  }
}

function initDashboard() {
  const now = new Date();
  const formatTgl = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const formatBln = formatTgl.substring(0, 7);

  if (document.getElementById("filter-date-input")) document.getElementById("filter-date-input").value = formatTgl;
  if (document.getElementById("filter-month-input")) document.getElementById("filter-month-input").value = formatBln;

  switchAdminSection("dash");
}

function switchAdminSection(sectionId) {
  document.querySelectorAll(".admin-card").forEach((card) => card.classList.add("hidden"));
  document.querySelectorAll(".btn-sidebar").forEach((btn) => btn.classList.remove("active"));

  document.getElementById("sec-" + sectionId).classList.remove("hidden");
  if (document.getElementById("menu-" + sectionId)) document.getElementById("menu-" + sectionId).classList.add("active");

  if (sectionId === "dash") calculateMetrics();
  if (sectionId === "pasien") loadMasterPasien();
  if (sectionId === "harian") renderRekapHarian();
  if (sectionId === "bulanan") renderRekapBulanan();
}

function calculateMetrics() {
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const thisMonth = today.substring(0, 7);

  document.getElementById("stat-hari-ini").textContent = data.filter(p => p.tanggal === today).length;
  document.getElementById("stat-bulan-ini").textContent = data.filter(p => p.tanggal && p.tanggal.startsWith(thisMonth)).length;
  document.getElementById("stat-dok").textContent = data.filter(p => p.layanan.includes("Dokter")).length;
  document.getElementById("stat-lab").textContent = data.filter(p => p.layanan.includes("Mandiri")).length;
}

function loadMasterPasien() {
  renderPasienTable(JSON.parse(localStorage.getItem("patients") || "[]"), "table-pasien-wrapper");
}

function renderPasienTable(data, targetWrapperId) {
  const wrapper = document.getElementById(targetWrapperId);
  if (!wrapper) return;
  if (data.length === 0) {
    wrapper.innerHTML = '<p style="padding:25px; color:#64748b; text-align:center; font-style:italic;">Belum ada record data pasien terdaftar.</p>';
    return;
  }

  let html = `<div style="overflow-x:auto;"><table style="width:100%; border-collapse:collapse; background:white; margin-top:10px; border-radius:8px; overflow:hidden;">
    <thead style="background:#f8fafc; text-align:left; color:#475569;">
        <tr>
            <th style="padding:14px; border-bottom:2px solid #e2e8f0;">ID Registrasi / Antrian</th>
            <th style="padding:14px; border-bottom:2px solid #e2e8f0;">Nama Lengkap</th>
            <th style="padding:14px; border-bottom:2px solid #e2e8f0;">NIK KTP</th>
            <th style="padding:14px; border-bottom:2px solid #e2e8f0;">Jenis Layanan</th>
            <th style="padding:14px; border-bottom:2px solid #e2e8f0;">Tanggal Input</th>
            <th style="padding:14px; border-bottom:2px solid #e2e8f0; text-align:center;">Manajemen</th>
        </tr>
    </thead><tbody>`;

  data.slice().reverse().forEach((p) => {
    html += `<tr style="border-bottom:1px solid #f1f5f9; color:#1e293b;">
            <td style="padding:14px;"><strong>${p.reg}</strong><br><small style="color:#2563eb; font-weight:600;">Antrian No: ${p.antrian}</small></td>
            <td style="padding:14px; font-weight:500;">${p.nama}</td>
            <td style="padding:14px; font-family:monospace;">${p.nik}</td>
            <td style="padding:14px;"><span style="font-size:0.85rem; background:#f0f4f9; padding:4px 8px; border-radius:6px;">${p.layanan}</span></td>
            <td style="padding:14px;">${p.tanggal}</td>
            <td style="padding:14px; text-align:center;"><button style="background:#f43f5e; color:white; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.85rem; font-weight:600;" onclick="hapusPasien('${p.reg}')">🗑️ Hapus</button></td>
        </tr>`;
  });
  wrapper.innerHTML = html + "</tbody></table></div>";
}

function searchPasienTable() {
  const kw = document.getElementById("search-pasien").value.toLowerCase();
  const filtered = JSON.parse(localStorage.getItem("patients") || "[]").filter(p => p.nama.toLowerCase().includes(kw) || p.nik.includes(kw));
  renderPasienTable(filtered, "table-pasien-wrapper");
}

// 3. ENGINE EKSPOR EXCEL CSV LAPORAN CLINIC
function generateCSVString(dataset) {
  let csv = "\uFEFFNo Registrasi,No Antrian,Nama,NIK,No HP,Layanan,Item Lab,Tanggal\n";
  dataset.forEach((p) => { csv += `"${p.reg}","${p.antrian}","${p.nama}","${p.nik}","${p.hp}","${p.layanan}","${p.pemeriksaan || "-"}","${p.tanggal}"\n`; });
  return csv;
}

function downloadCSVFile(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function csvExportGlobal() {
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  if (data.length === 0) return alert("Database rekap pasien kosong!");
  downloadCSVFile(generateCSVString(data), "Rekap_Global_Pasien.csv");
}

function exportCSVHarian() {
  const tgl = document.getElementById("filter-date-input").value;
  const filtered = JSON.parse(localStorage.getItem("patients") || "[]").filter(p => p.tanggal === tgl);
  if (filtered.length === 0) return alert("Data kosong di tanggal ini!");
  downloadCSVFile(generateCSVString(filtered), `Laporan_Harian_${tgl}.csv`);
}

function exportCSVBulanan() {
  const bln = document.getElementById("filter-month-input").value;
  const filtered = JSON.parse(localStorage.getItem("patients") || "[]").filter(p => p.tanggal && p.tanggal.startsWith(bln));
  if (filtered.length === 0) return alert("Data kosong di bulan ini!");
  downloadCSVFile(generateCSVString(filtered), `Laporan_Bulanan_${bln}.csv`);
}

function hapusPasien(regId) {
  if (confirm("Hapus berkas pendaftaran pasien ini?")) {
    let data = JSON.parse(localStorage.getItem("patients") || "[]").filter(p => p.reg !== regId);
    localStorage.setItem("patients", JSON.stringify(data));
    initDashboard();
  }
}