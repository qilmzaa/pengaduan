import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/landing/Navbar.jsx';
import Hero from '../components/landing/Hero.jsx';
import FeatureCards from '../components/landing/FeatureCards.jsx';
import KategoriSection from '../components/landing/KategoriSection.jsx';
import AlurStatistik from '../components/landing/AlurStatistik.jsx';
import Footer from '../components/landing/Footer.jsx';

export default function Landing() {
  const [kategori, setKategori] = useState([]);
  const [totalPengaduan, setTotalPengaduan] = useState(0);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let hidup = true;
    Promise.allSettled([
      api.get('/public/categories'),
      api.get('/public/stats'),
    ]).then(([kat, stat]) => {
      if (!hidup) return;
      if (kat.status === 'fulfilled') setKategori(kat.value.data.data || []);
      if (stat.status === 'fulfilled') setTotalPengaduan(stat.value.data.data.totalPengaduan || 0);
      setMemuat(false);
    });
    return () => {
      hidup = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main>
        <Hero />
        <FeatureCards />
        <KategoriSection kategori={kategori} memuat={memuat} />
        <AlurStatistik
          statistik={{ totalPengaduan, totalKategori: kategori.length }}
        />
      </main>
      <Footer totalPengaduan={totalPengaduan} totalKategori={kategori.length} />
    </div>
  );
}
