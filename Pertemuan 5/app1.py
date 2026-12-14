import streamlit as st
from core import Block, Blockchain

st.set_page_config(page_title="Supply Chain Qurban", page_icon="🐄", layout="wide")
st.title(" 🐄 Sistem Pelacakan Rantai Pasok Hewan Qurban")

if "qurban_chain" not in st.session_state:
    st.session_state.qurban_chain = Blockchain()

# --- Panel Developer: Simulasi Hacking ---
with st.sidebar:
    st.header("⚙️ Panel Developer")
    st.markdown("Gunakan tombol di bawah ini untuk mensimulasikan peretasan data pada Blockchain.")
    
    # Ubah Data Secara Paksa (Tombol HACK BLOK 1)
    if st.button("🚨 HACK BLOK 1"):
        if len(st.session_state.qurban_chain.chain) > 1:
            st.session_state.qurban_chain.chain[1].data = "DATA HEWAN PALSU!"
            st.error("Peretasan Berhasil! Data blok index 1 telah diubah secara paksa.")
        else:
            st.warning("Gagal! Tambahkan minimal 1 blok terlebih dahulu (Mine Block).")

    st.markdown("---")

    st.subheader("🛡️ Validasi Sistem")
    if st.button("🛡️ Cek Integritas Rantai"):
        if st.session_state.qurban_chain.is_chain_valid():
            st.success("Status Jaringan: AMAN (Rantai Valid)")
        else: 
            st.error("Status Jaringan: BAHAYA (Data telah dimanipulasi!)")

# Form Input Hewan Qurban
with st.form(key="form_tambah_data", clear_on_submit=True):
    st.markdown("**Masukkan Data Pengiriman Hewan Qurban Baru**")
    
    # Membagi layout menjadi 4 kolom
    col1, col2, col3, col4 = st.columns(4)
    
    with col1:
        jenis_hewan = st.selectbox("Jenis Hewan:", ["Sapi", "Kambing", "Domba"])
    with col2:
        berat_kg = st.number_input("Berat (kg):", min_value=10, step=1)
    with col3:
        lokasi = st.text_input("Asal Peternakan:")
    with col4:
        nama_pengirim = st.text_input("Nama Peternak/Pengirim:")
    
    submit_button = st.form_submit_button("⛏️ Mine Block ( Tambah Data )")

    if submit_button:
        if lokasi and nama_pengirim:
            
            # GABUNGKAN DATA
            data_qurban = f"{jenis_hewan} ({berat_kg} kg) | Dari: {lokasi} | Peternak: {nama_pengirim}"
            
            new_index = len(st.session_state.qurban_chain.chain)
            new_block = Block(new_index, data_qurban, "")

            with st.spinner("Sedang mencari Hash yang tepat (Mining)..."):
                st.session_state.qurban_chain.add_block(new_block)

            st.success(f"Berhasil! Data '{data_qurban}' diamankan ke dalam rantai.")
        else:
            st.warning("Gagal! Mohon lengkapi kolom Asal Peternakan dan Nama Peternak.")

st.subheader("📕 Buku Besar (Ledger)")
for block in st.session_state.qurban_chain.chain:
    with st.expander(f"Blok #{block.index} - Hash: {block.hash[:15]}..."):
        st.write(f"**Waktu:** {block.timestamp_readable}")
        st.write(f"**Data:** {block.data}")
        st.write(f"**Nonce:** {block.nonce}")
        st.write(f"**Previous Hash:** {block.previous_hash}")
        st.info(f"**Hash:** {block.hash}")