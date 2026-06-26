'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

const MERCH = [
  {
    id: 1,
    name: 'Vibe Coder Cyberpunk Hoodie',
    price: '$65',
    category: 'Apparel',
    description: 'Heavyweight organic cotton, featuring reflective VibeAudit logo and back-printed terminal code script.',
  },
  {
    id: 2,
    name: 'Agentic Compliance Decal Pack',
    price: '$12',
    category: 'Stickers',
    description: 'Ultra-durable vinyl decals with holographic details to protect your vibe-coding machine.',
  },
  {
    id: 3,
    name: 'VibeAudit Hardware Security Key',
    price: '$55',
    category: 'Hardware',
    description: 'YubiKey 5C NFC custom VibeAudit edition, pre-configured for hardware-level workspace MFA.',
  },
];

export default function ShopPage() {
  return (
    <PublicLayout>
      <div className="max-w-[900px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              VibeAudit Gear
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            Cyberpunk gear & custom keys.
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            Equip yourself and your workspace with high-grade VibeAudit hardware keys, custom fit code-hoodies, and premium workspace aesthetics.
          </p>
        </div>

        {/* Merch Grid */}
        <div className="grid sm:grid-cols-3 gap-6">
          {MERCH.map((item) => (
            <div
              key={item.id}
              className="border border-[#1f2228] bg-[#0c0c0b] p-6 hover:border-[#ff6308]/50 transition-colors duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[9px] text-[#474747] uppercase mb-4">
                  <span>{item.category}</span>
                  <span className="text-white font-bold">{item.price}</span>
                </div>
                <h3 className="text-white text-base font-sans tracking-[-0.01em] font-medium leading-snug mb-3">
                  {item.name}
                </h3>
                <p className="text-[#7d8187] text-xs leading-relaxed mb-6">
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => alert(`${item.name} added to cart (Simulation)`)}
                className="w-full border border-[#474747] group-hover:border-white bg-transparent text-white font-mono text-[10px] tracking-[1px] uppercase py-2 transition-colors cursor-pointer"
              >
                Add To Cart
              </button>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
