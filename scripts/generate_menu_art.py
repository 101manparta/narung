#!/usr/bin/env python3
"""Generate museum-poster style culinary PNG illustrations for Narung Coffee & Eatery menu tickets."""

import math
from pathlib import Path
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET

OUT_DIR = Path("public/assets/menu")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def svg_wrap(body: str) -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 260 260">\n'
        f"{body}\n"
        "</svg>\n"
    )


ARTWORKS: dict[str, str] = {
    "kopi-susu-narung": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#13318F"/>
      <path d="M0 0 H148 L108 260 H0 Z" fill="#E69F45"/>
      <circle cx="198" cy="56" r="44" fill="#D94B2B"/>
      <path d="M138 260 Q198 166 260 192 V260 Z" fill="#F4DFC8" fill-opacity="0.92"/>
      <ellipse cx="132" cy="224" rx="52" ry="10" fill="#0B132B" fill-opacity="0.35"/>
      <path d="M84 62 H176 L164 216 C163 222 157 226 150 226 H110 C103 226 97 222 96 216 Z" fill="#F8F2E7" stroke="#0B132B" stroke-width="5" stroke-linejoin="round"/>
      <path d="M95 178 H165 L162 214 C161 219 156 222 150 222 H110 C104 222 99 219 98 214 Z" fill="#8C4216"/>
      <path d="M94 176 Q116 164 132 178 T166 172 V186 H94 Z" fill="#B55D1E"/>
      <path d="M90 112 H170 L165 176 Q146 166 130 176 Q112 164 95 176 Z" fill="#F4E4CE"/>
      <path d="M91 102 C112 132 126 118 134 152 C142 124 156 138 170 108 L168 132 C152 152 142 144 130 168 C118 142 104 148 92 126 Z" fill="#4A2511"/>
      <path d="M88 86 H172 L170 112 Q150 120 130 110 Q110 122 90 112 Z" fill="#2A1409"/>
      <ellipse cx="130" cy="86" rx="42" ry="7" fill="#C47B43"/>
      <rect x="98" y="88" width="22" height="22" rx="3" transform="rotate(-14 109 99)" fill="#FFFFFF" fill-opacity="0.72" stroke="#0B132B" stroke-width="2.5"/>
      <rect x="132" y="92" width="24" height="22" rx="3" transform="rotate(11 144 103)" fill="#FFFFFF" fill-opacity="0.68" stroke="#0B132B" stroke-width="2.5"/>
      <rect x="114" y="106" width="20" height="20" rx="3" transform="rotate(24 124 116)" fill="#FFFFFF" fill-opacity="0.58" stroke="#0B132B" stroke-width="2.5"/>
      <path d="M148 24 L132 142 L140 144 L156 26 Z" fill="#0038A8" stroke="#0B132B" stroke-width="2.5"/>
      <line x1="147" y1="36" x2="155" y2="39" stroke="#AEEE3A" stroke-width="3"/>
      <line x1="144" y1="54" x2="152" y2="57" stroke="#AEEE3A" stroke-width="3"/>
      <line x1="141" y1="72" x2="149" y2="75" stroke="#AEEE3A" stroke-width="3"/>
      <line x1="94" y1="76" x2="101" y2="196" stroke="#FFFFFF" stroke-width="3.5" stroke-opacity="0.75" stroke-linecap="round"/>
      <ellipse cx="52" cy="212" rx="13" ry="9" transform="rotate(-24 52 212)" fill="#2A1409" stroke="#0B132B" stroke-width="2.5"/>
      <path d="M44 215 Q52 212 60 209" stroke="#E69F45" stroke-width="2" fill="none"/>
      <ellipse cx="206" cy="218" rx="12" ry="8" transform="rotate(18 206 218)" fill="#2A1409" stroke="#0B132B" stroke-width="2.5"/>
    """),

    "kintamani-v60": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#D95D24"/>
      <path d="M0 142 Q128 104 260 148 V260 H0 Z" fill="#1D5B4C"/>
      <circle cx="56" cy="58" r="38" fill="#F2C14E"/>
      <rect x="148" y="20" width="94" height="106" fill="#F9EAE1" fill-opacity="0.22"/>
      <ellipse cx="144" cy="224" rx="50" ry="9" fill="#101816" fill-opacity="0.35"/>
      <path d="M108 144 H180 L196 208 C198 218 190 224 178 224 H110 C98 224 90 218 92 208 Z" fill="#F5EFE6" fill-opacity="0.88" stroke="#18181B" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M101 174 H187 L193 206 C195 215 188 220 177 220 H111 C100 220 93 215 95 206 Z" fill="#9E3814"/>
      <ellipse cx="144" cy="174" rx="43" ry="6" fill="#D96B27"/>
      <path d="M180 154 C208 154 210 198 188 202" fill="none" stroke="#18181B" stroke-width="6" stroke-linecap="round"/>
      <path d="M98 84 H190 L164 140 H124 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="108" y="138" width="72" height="9" rx="3" fill="#0038A8" stroke="#18181B" stroke-width="3.5"/>
      <path d="M108 84 L124 68 H164 L180 84 Z" fill="#F4DFC8" stroke="#18181B" stroke-width="3.5"/>
      <path d="M126 88 L134 134 M144 88 V134 M162 88 L154 134" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M16 42 H62 L68 96 H12 Z" fill="#18181B"/>
      <path d="M62 82 C88 82 94 40 122 46" fill="none" stroke="#18181B" stroke-width="6" stroke-linecap="round"/>
      <path d="M124 48 Q138 62 140 84" fill="none" stroke="#F2C14E" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="52" cy="198" r="26" fill="#F29124" stroke="#18181B" stroke-width="3.5"/>
      <circle cx="52" cy="198" r="19" fill="#F9C74F"/>
      <line x1="52" y1="179" x2="52" y2="217" stroke="#F29124" stroke-width="2.5"/>
      <line x1="33" y1="198" x2="71" y2="198" stroke="#F29124" stroke-width="2.5"/>
      <line x1="39" y1="185" x2="65" y2="211" stroke="#F29124" stroke-width="2"/>
      <line x1="65" y1="185" x2="39" y2="211" stroke="#F29124" stroke-width="2"/>
    """),

    "narung-dirty-latte": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#0C2D78"/>
      <path d="M132 0 H260 V260 H88 Z" fill="#2667C9"/>
      <circle cx="62" cy="68" r="46" fill="#AEEE3A"/>
      <rect x="0" y="180" width="260" height="80" fill="#EFE7DA"/>
      <ellipse cx="132" cy="216" rx="64" ry="12" fill="#091124" fill-opacity="0.28"/>
      <path d="M74 74 H190 L180 204 C179 212 172 216 164 216 H100 C92 216 85 212 84 204 Z" fill="#FAF5EE" stroke="#091124" stroke-width="5" stroke-linejoin="round"/>
      <path d="M86 196 H178 L176 206 C175 211 170 213 163 213 H101 C94 213 89 211 88 206 Z" fill="#D6D3CD"/>
      <path d="M80 120 H184 L179 194 H85 Z" fill="#FFFDF9"/>
      <path d="M77 92 H187 L184 128 C172 134 166 172 154 176 C144 178 142 140 132 142 C122 144 118 186 106 184 C96 182 94 136 80 130 Z" fill="#4A2411"/>
      <path d="M77 92 H187 L185 112 C164 118 156 146 146 146 C136 146 132 118 118 122 C104 126 100 152 82 120 Z" fill="#2A1106"/>
      <ellipse cx="132" cy="92" rx="54" ry="11" fill="#C97A42" stroke="#091124" stroke-width="3.5"/>
      <ellipse cx="132" cy="92" rx="34" ry="6" fill="#F2D0A9"/>
      <circle cx="102" cy="158" r="5" fill="#6F3B1F"/>
      <circle cx="158" cy="148" r="4" fill="#6F3B1F"/>
      <circle cx="132" cy="176" r="4.5" fill="#8C5230"/>
      <line x1="88" y1="98" x2="94" y2="190" stroke="#FFFFFF" stroke-width="4" stroke-opacity="0.7" stroke-linecap="round"/>
    """),

    "flat-white": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#7A3E26"/>
      <path d="M0 0 H120 V260 H0 Z" fill="#D9A066"/>
      <circle cx="204" cy="54" r="38" fill="#1E468C"/>
      <path d="M0 174 H260 V260 H0 Z" fill="#F6EDE3" fill-opacity="0.92"/>
      <ellipse cx="130" cy="186" rx="88" ry="28" fill="#0038A8" stroke="#1C110C" stroke-width="4.5"/>
      <ellipse cx="130" cy="184" rx="56" ry="16" fill="#1852C4"/>
      <path d="M68 100 H188 C186 158 164 186 128 186 C92 186 70 158 68 100 Z" fill="#FFFFFF" stroke="#1C110C" stroke-width="4.5"/>
      <path d="M185 112 C214 112 214 152 180 154" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
      <path d="M185 112 C214 112 214 152 180 154" fill="none" stroke="#1C110C" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="128" cy="100" rx="60" ry="22" fill="#9E562A" stroke="#1C110C" stroke-width="4"/>
      <path d="M128 114 C104 112 96 96 114 92 C122 90 128 98 128 98 C128 98 134 90 142 92 C160 96 152 112 128 114 Z" fill="#FFFDF9"/>
      <path d="M128 101 C114 99 110 88 122 86 C126 85 128 91 128 91 C128 91 130 85 134 86 C146 88 142 99 128 101 Z" fill="#FFFDF9"/>
      <circle cx="128" cy="84" r="5.5" fill="#FFFDF9"/>
      <ellipse cx="44" cy="212" rx="14" ry="11" transform="rotate(-15 44 212)" fill="#8C4A22" stroke="#1C110C" stroke-width="3"/>
      <ellipse cx="40" cy="208" rx="6" ry="4" fill="#D9A066"/>
      <ellipse cx="212" cy="214" rx="13" ry="10" transform="rotate(20 212 214)" fill="#8C4A22" stroke="#1C110C" stroke-width="3"/>
    """),

    "espresso-tonic-yuzu": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#1B4965"/>
      <path d="M128 0 H260 V142 L100 180 Z" fill="#E05A47"/>
      <circle cx="60" cy="64" r="42" fill="#F4C93B"/>
      <rect x="0" y="190" width="260" height="70" fill="#F4F7ED"/>
      <path d="M88 46 H172 L166 218 C166 224 160 228 154 228 H106 C100 228 94 224 94 218 Z" fill="#E8F6FA" fill-opacity="0.92" stroke="#102433" stroke-width="4.5"/>
      <path d="M92 108 H168 L164 214 C164 219 159 222 153 222 H107 C101 222 96 219 96 214 Z" fill="#F9DC5C" fill-opacity="0.72"/>
      <circle cx="128" cy="144" r="24" fill="#F4B942" stroke="#102433" stroke-width="3"/>
      <circle cx="128" cy="144" r="18" fill="#FFF3B0"/>
      <line x1="128" y1="126" x2="128" y2="162" stroke="#F4B942" stroke-width="2"/>
      <line x1="110" y1="144" x2="146" y2="144" stroke="#F4B942" stroke-width="2"/>
      <rect x="102" y="108" width="22" height="22" rx="3" transform="rotate(-12 113 119)" fill="#FFFFFF" fill-opacity="0.72" stroke="#102433" stroke-width="2.5"/>
      <rect x="134" y="114" width="22" height="22" rx="3" transform="rotate(14 145 125)" fill="#FFFFFF" fill-opacity="0.68" stroke="#102433" stroke-width="2.5"/>
      <path d="M90 74 H170 L169 108 Q148 118 130 108 Q112 118 91 108 Z" fill="#3B1D0F"/>
      <ellipse cx="130" cy="74" rx="40" ry="7" fill="#C47438" stroke="#102433" stroke-width="3"/>
      <circle cx="108" cy="198" r="3.5" fill="#FFFFFF" stroke="#102433" stroke-width="1.5"/>
      <circle cx="144" cy="188" r="4" fill="#FFFFFF" stroke="#102433" stroke-width="1.5"/>
      <circle cx="124" cy="178" r="3" fill="#FFFFFF" stroke="#102433" stroke-width="1.5"/>
      <circle cx="152" cy="166" r="2.8" fill="#FFFFFF" stroke="#102433" stroke-width="1.5"/>
      <circle cx="114" cy="164" r="2.5" fill="#FFFFFF" stroke="#102433" stroke-width="1.5"/>
      <path d="M162 66 C182 52 194 74 176 86" fill="none" stroke="#F4C93B" stroke-width="6" stroke-linecap="round"/>
    """),

    "uji-matcha-cloud": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#15543E"/>
      <path d="M0 0 H134 L98 260 H0 Z" fill="#7CC348"/>
      <circle cx="196" cy="64" r="44" fill="#E85D44"/>
      <rect x="0" y="188" width="260" height="72" fill="#F2EFE4"/>
      <path d="M62 72 H148 L140 206 C139 213 133 217 126 217 H84 C77 217 71 213 70 206 Z" fill="#FFFDF7" stroke="#0B241B" stroke-width="4.5"/>
      <path d="M67 132 H143 L139 204 C138 209 133 213 126 213 H84 C77 213 72 209 71 204 Z" fill="#F6F2E4"/>
      <path d="M64 88 H146 L144 134 C132 142 126 164 114 162 C104 160 100 132 88 138 C76 144 74 128 67 132 Z" fill="#2E7D32"/>
      <ellipse cx="105" cy="88" rx="41" ry="8" fill="#68B849" stroke="#0B241B" stroke-width="3"/>
      <rect x="78" y="92" width="20" height="20" rx="3" transform="rotate(-10 88 102)" fill="#E8F5E9" fill-opacity="0.7" stroke="#0B241B" stroke-width="2.5"/>
      <rect x="108" y="94" width="20" height="20" rx="3" transform="rotate(14 118 104)" fill="#E8F5E9" fill-opacity="0.7" stroke="#0B241B" stroke-width="2.5"/>
      <rect x="184" y="138" width="28" height="72" rx="6" fill="#E3B778" stroke="#0B241B" stroke-width="4"/>
      <rect x="184" y="162" width="28" height="8" fill="#0B241B"/>
      <path d="M186 138 C172 104 176 74 198 70 C220 74 224 104 210 138 Z" fill="#E8C688" stroke="#0B241B" stroke-width="3.5"/>
      <line x1="191" y1="74" x2="191" y2="136" stroke="#8C6239" stroke-width="2"/>
      <line x1="198" y1="72" x2="198" y2="136" stroke="#8C6239" stroke-width="2"/>
      <line x1="205" y1="74" x2="205" y2="136" stroke="#8C6239" stroke-width="2"/>
      <path d="M32 206 Q46 184 62 204 Q46 218 32 206 Z" fill="#2E7D32" stroke="#0B241B" stroke-width="2.5"/>
    """),

    "roasted-hojicha": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#8C3B2B"/>
      <path d="M126 0 H260 V260 H84 Z" fill="#2B5B84"/>
      <circle cx="56" cy="60" r="40" fill="#D99B4E"/>
      <rect x="0" y="186" width="260" height="74" fill="#F4E8D8"/>
      <path d="M84 68 H176 L166 214 C165 220 159 224 152 224 H108 C101 224 95 220 94 214 Z" fill="#FBF5EA" stroke="#22110C" stroke-width="4.5"/>
      <path d="M88 120 H172 L166 210 C165 216 159 220 152 220 H108 C101 220 95 216 94 210 Z" fill="#EFE0C6"/>
      <path d="M93 176 Q128 164 167 176 L165 212 C164 216 159 219 152 219 H108 C101 219 96 216 95 212 Z" fill="#8C4A22"/>
      <path d="M86 86 H174 L171 124 C156 130 144 156 130 152 C116 148 106 124 88 128 Z" fill="#7D4427"/>
      <ellipse cx="130" cy="86" rx="44" ry="8" fill="#B56B3D" stroke="#22110C" stroke-width="3"/>
      <rect x="100" y="90" width="22" height="22" rx="3" transform="rotate(-10 111 101)" fill="#FFF8EC" fill-opacity="0.65" stroke="#22110C" stroke-width="2.5"/>
      <rect x="134" y="92" width="22" height="22" rx="3" transform="rotate(14 145 103)" fill="#FFF8EC" fill-opacity="0.65" stroke="#22110C" stroke-width="2.5"/>
      <line x1="42" y1="224" x2="62" y2="112" stroke="#D99B4E" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="52" cy="134" rx="5" ry="10" transform="rotate(-25 52 134)" fill="#F2C14E" stroke="#22110C" stroke-width="2"/>
      <ellipse cx="64" cy="144" rx="5" ry="10" transform="rotate(35 64 144)" fill="#F2C14E" stroke="#22110C" stroke-width="2"/>
      <ellipse cx="48" cy="158" rx="5" ry="10" transform="rotate(-25 48 158)" fill="#F2C14E" stroke="#22110C" stroke-width="2"/>
      <path d="M188 206 Q206 184 222 204 Q204 218 188 206 Z" fill="#5E3018" stroke="#22110C" stroke-width="2.5"/>
    """),

    "lychee-breeze-tea": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#C83E4D"/>
      <path d="M0 116 Q128 84 260 120 V260 H0 Z" fill="#2A7F62"/>
      <circle cx="204" cy="56" r="40" fill="#F4B942"/>
      <rect x="0" y="192" width="260" height="68" fill="#FCEFF1"/>
      <path d="M84 58 H176 L165 216 C164 222 158 226 152 226 H108 C102 226 96 222 95 216 Z" fill="#F9A03F" fill-opacity="0.88" stroke="#1D1215" stroke-width="4.5"/>
      <path d="M90 108 H170 L164 212 C163 217 158 221 152 221 H108 C102 221 97 217 96 212 Z" fill="#E36414" fill-opacity="0.78"/>
      <ellipse cx="130" cy="84" rx="44" ry="8" fill="#F4B942" stroke="#1D1215" stroke-width="3"/>
      <circle cx="112" cy="156" r="18" fill="#FFF7F9" stroke="#1D1215" stroke-width="3"/>
      <path d="M100 152 Q112 142 124 154 Q112 166 100 152 Z" fill="#F4CBD5"/>
      <circle cx="146" cy="178" r="17" fill="#FFF7F9" stroke="#1D1215" stroke-width="3"/>
      <path d="M135 174 Q146 165 157 177 Q146 188 135 174 Z" fill="#F4CBD5"/>
      <rect x="98" y="96" width="22" height="22" rx="3" transform="rotate(-12 109 107)" fill="#FFFFFF" fill-opacity="0.68" stroke="#1D1215" stroke-width="2.5"/>
      <rect x="134" y="102" width="22" height="22" rx="3" transform="rotate(14 145 113)" fill="#FFFFFF" fill-opacity="0.68" stroke="#1D1215" stroke-width="2.5"/>
      <path d="M132 76 Q116 42 146 38 Q154 64 132 76 Z" fill="#4EA832" stroke="#1D1215" stroke-width="3"/>
      <path d="M142 78 Q168 48 182 68 Q162 88 142 78 Z" fill="#7CC348" stroke="#1D1215" stroke-width="3"/>
      <circle cx="52" cy="204" r="18" fill="#D93848" stroke="#1D1215" stroke-width="3"/>
      <circle cx="46" cy="198" r="2" fill="#FCEFF1"/>
      <circle cx="56" cy="206" r="2" fill="#FCEFF1"/>
      <circle cx="48" cy="212" r="2" fill="#FCEFF1"/>
    """),

    "almond-croissant": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#1C4E80"/>
      <path d="M0 132 H260 V260 H0 Z" fill="#C46D27"/>
      <circle cx="62" cy="58" r="40" fill="#F3C65F"/>
      <ellipse cx="132" cy="176" rx="102" ry="44" fill="#FBF0D9" stroke="#241409" stroke-width="4.5"/>
      <ellipse cx="132" cy="176" rx="76" ry="30" fill="#F4DFC0"/>
      <path d="M44 166 C56 100 102 82 132 82 C162 82 208 100 220 166 C202 184 184 176 174 160 C156 168 108 168 90 160 C80 176 62 184 44 166 Z" fill="#C97324" stroke="#241409" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M88 94 C80 116 80 144 90 160" fill="none" stroke="#241409" stroke-width="3.5"/>
      <path d="M112 84 C104 112 104 142 110 164" fill="none" stroke="#241409" stroke-width="3.5"/>
      <path d="M152 84 C160 112 160 142 154 164" fill="none" stroke="#241409" stroke-width="3.5"/>
      <path d="M176 94 C184 116 184 144 174 160" fill="none" stroke="#241409" stroke-width="3.5"/>
      <path d="M104 94 C122 86 142 86 160 94 C156 122 146 134 132 134 C118 134 108 122 104 94 Z" fill="#F4C95D"/>
      <ellipse cx="118" cy="108" rx="9" ry="5" transform="rotate(-24 118 108)" fill="#FFF5DF" stroke="#6B3A18" stroke-width="2"/>
      <ellipse cx="142" cy="104" rx="9" ry="5" transform="rotate(20 142 104)" fill="#FFF5DF" stroke="#6B3A18" stroke-width="2"/>
      <ellipse cx="130" cy="122" rx="9" ry="5" transform="rotate(8 130 122)" fill="#FFF5DF" stroke="#6B3A18" stroke-width="2"/>
      <ellipse cx="96" cy="128" rx="8" ry="4.5" transform="rotate(-38 96 128)" fill="#FFF5DF" stroke="#6B3A18" stroke-width="2"/>
      <ellipse cx="164" cy="126" rx="8" ry="4.5" transform="rotate(34 164 126)" fill="#FFF5DF" stroke="#6B3A18" stroke-width="2"/>
      <circle cx="110" cy="142" r="2.2" fill="#FFFFFF"/>
      <circle cx="146" cy="138" r="2.2" fill="#FFFFFF"/>
      <circle cx="128" cy="96" r="2" fill="#FFFFFF"/>
    """),

    "butter-croissant": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#1E4E8C"/>
      <path d="M140 0 H260 V260 H84 Z" fill="#D85A3F"/>
      <circle cx="58" cy="64" r="38" fill="#E6A13C"/>
      <rect x="0" y="180" width="260" height="80" fill="#FAF2E1"/>
      <ellipse cx="130" cy="192" rx="94" ry="26" fill="#E6D5B8" stroke="#131D33" stroke-width="4"/>
      <path d="M40 164 C54 92 98 76 130 76 C162 76 206 92 220 164 C202 184 184 176 174 158 C156 168 104 168 86 158 C76 176 58 184 40 164 Z" fill="#E39735" stroke="#131D33" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M106 80 L114 162 L146 162 L154 80 C138 74 122 74 106 80 Z" fill="#F2B950" stroke="#131D33" stroke-width="3.5"/>
      <path d="M78 96 C70 118 74 146 86 158" fill="none" stroke="#131D33" stroke-width="3.5"/>
      <path d="M182 96 C190 118 186 146 174 158" fill="none" stroke="#131D33" stroke-width="3.5"/>
      <path d="M114 102 Q130 96 146 102" fill="none" stroke="#FFF3D6" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="172,188 212,188 220,204 180,204" fill="#FBE172" stroke="#131D33" stroke-width="3"/>
      <polygon points="172,188 180,204 180,218 172,202" fill="#E6B83C" stroke="#131D33" stroke-width="3"/>
      <rect x="180" y="204" width="40" height="14" fill="#F4C94E" stroke="#131D33" stroke-width="3"/>
      <polygon points="56,196 66,192 62,202" fill="#D9822B"/>
      <polygon points="74,204 82,199 80,208" fill="#D9822B"/>
    """),

    "burnt-cheesecake": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#3B2314"/>
      <path d="M0 0 H136 L104 260 H0 Z" fill="#4F8A6E"/>
      <circle cx="204" cy="56" r="40" fill="#E89C31"/>
      <rect x="0" y="186" width="260" height="74" fill="#FFF3DC"/>
      <ellipse cx="130" cy="196" rx="98" ry="30" fill="#FFFFFF" stroke="#1A0F08" stroke-width="4.5"/>
      <ellipse cx="130" cy="196" rx="74" ry="18" fill="#F4EFE6"/>
      <polygon points="56,114 186,136 186,196 56,174" fill="#FBE7B2" stroke="#1A0F08" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M74 128 Q128 134 174 148 Q166 182 118 176 Q74 170 74 128 Z" fill="#FFF8E1"/>
      <path d="M56 114 L148 70 C172 80 186 104 186 136 Z" fill="#5C280E" stroke="#1A0F08" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M186 136 C192 140 194 174 186 196 L186 136 Z" fill="#7D3B16" stroke="#1A0F08" stroke-width="4"/>
      <ellipse cx="134" cy="102" rx="22" ry="8" transform="rotate(10 134 102)" fill="#381405"/>
      <circle cx="96" cy="146" r="1.8" fill="#3B2314"/>
      <circle cx="122" cy="158" r="1.8" fill="#3B2314"/>
      <circle cx="150" cy="162" r="1.8" fill="#3B2314"/>
      <rect x="24" y="210" width="52" height="5" rx="2.5" fill="#0038A8" stroke="#1A0F08" stroke-width="2"/>
      <polygon points="74,207 92,207 92,218 74,218" fill="#CBD5E1" stroke="#1A0F08" stroke-width="2"/>
    """),

    "pain-au-chocolat": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#231B42"/>
      <path d="M126 0 H260 V260 H86 Z" fill="#C95A3A"/>
      <circle cx="58" cy="60" r="38" fill="#E5B25D"/>
      <rect x="0" y="182" width="260" height="78" fill="#F5E9DA"/>
      <ellipse cx="132" cy="192" rx="94" ry="26" fill="#FAF4EB" stroke="#120D24" stroke-width="4.5"/>
      <path d="M62 114 C62 84 198 84 198 114 V178 C198 190 62 190 62 178 Z" fill="#D9822B" stroke="#120D24" stroke-width="4.5"/>
      <path d="M62 116 Q96 90 130 116 Q164 90 198 116" fill="none" stroke="#FFF2D6" stroke-width="4"/>
      <path d="M62 116 L198 116" stroke="#120D24" stroke-width="3"/>
      <rect x="68" y="118" width="124" height="62" rx="8" fill="#F3C77A"/>
      <rect x="86" y="140" width="32" height="22" rx="5" fill="#2E160B" stroke="#120D24" stroke-width="3"/>
      <rect x="142" y="140" width="32" height="22" rx="5" fill="#2E160B" stroke="#120D24" stroke-width="3"/>
      <line x1="92" y1="146" x2="110" y2="146" stroke="#8C4F32" stroke-width="3" stroke-linecap="round"/>
      <line x1="148" y1="146" x2="166" y2="146" stroke="#8C4F32" stroke-width="3" stroke-linecap="round"/>
      <path d="M76 130 Q102 122 124 134" fill="none" stroke="#C47122" stroke-width="2.5"/>
      <path d="M136 134 Q158 122 184 130" fill="none" stroke="#C47122" stroke-width="2.5"/>
      <rect x="38" y="198" width="18" height="12" transform="rotate(-12 47 204)" fill="#2E160B" stroke="#120D24" stroke-width="2.5"/>
    """),

    "narung-crispy-chicken-bowl": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#C93B2B"/>
      <path d="M0 0 H128 L92 260 H0 Z" fill="#1B6B4D"/>
      <circle cx="204" cy="54" r="38" fill="#F4B942"/>
      <rect x="0" y="182" width="260" height="78" fill="#F8EFE6"/>
      <path d="M46 130 H214 C210 198 176 226 130 226 C84 226 50 198 46 130 Z" fill="#0038A8" stroke="#1B110F" stroke-width="4.5"/>
      <ellipse cx="130" cy="130" rx="84" ry="30" fill="#FFFFFF" stroke="#1B110F" stroke-width="4.5"/>
      <path d="M56 128 C64 90 124 90 132 128 Z" fill="#FFFDF9" stroke="#1B110F" stroke-width="3"/>
      <ellipse cx="152" cy="118" rx="28" ry="16" transform="rotate(-12 152 118)" fill="#E07A22" stroke="#1B110F" stroke-width="3.5"/>
      <ellipse cx="176" cy="132" rx="22" ry="13" transform="rotate(14 176 132)" fill="#C95E14" stroke="#1B110F" stroke-width="3.5"/>
      <ellipse cx="132" cy="136" rx="24" ry="14" fill="#F29E38" stroke="#1B110F" stroke-width="3.5"/>
      <circle cx="136" cy="114" r="7" fill="none" stroke="#D9468F" stroke-width="3.5"/>
      <circle cx="156" cy="126" r="6" fill="none" stroke="#D9468F" stroke-width="3"/>
      <circle cx="118" cy="126" r="5.5" fill="none" stroke="#D9468F" stroke-width="3"/>
      <circle cx="146" cy="108" r="3.5" fill="#DC2626"/>
      <circle cx="164" cy="116" r="3.5" fill="#DC2626"/>
      <circle cx="128" cy="138" r="3.5" fill="#DC2626"/>
      <line x1="112" y1="112" x2="124" y2="106" stroke="#4EA832" stroke-width="3" stroke-linecap="round"/>
      <line x1="158" y1="138" x2="172" y2="134" stroke="#4EA832" stroke-width="3" stroke-linecap="round"/>
      <path d="M74 134 L94 118 L106 146 Z" fill="#82CC16" stroke="#1B110F" stroke-width="3"/>
    """),

    "truffle-egg-brioche": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#205072"/>
      <path d="M130 0 H260 V260 H88 Z" fill="#CF5C36"/>
      <circle cx="58" cy="58" r="40" fill="#E2A336"/>
      <rect x="0" y="182" width="260" height="78" fill="#FBF3E4"/>
      <ellipse cx="130" cy="180" rx="102" ry="38" fill="#FFFFFF" stroke="#12202B" stroke-width="4.5"/>
      <polygon points="48,148 164,126 212,158 96,184" fill="#E39E46" stroke="#12202B" stroke-width="4.5" stroke-linejoin="round"/>
      <polygon points="48,148 96,184 96,204 48,168" fill="#9E5718" stroke="#12202B" stroke-width="4.5" stroke-linejoin="round"/>
      <polygon points="96,184 212,158 212,178 96,204" fill="#B86B23" stroke="#12202B" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M76 142 C72 110 112 96 138 112 C164 98 192 114 184 140 C166 154 96 164 76 142 Z" fill="#F8CE38" stroke="#12202B" stroke-width="4"/>
      <path d="M94 128 Q122 116 144 132 Q166 120 176 134" fill="none" stroke="#FFF3B0" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 108 C138 94 166 94 166 108 Z" fill="#6E4730" stroke="#12202B" stroke-width="3"/>
      <path d="M100 114 C100 100 124 100 124 114 Z" fill="#6E4730" stroke="#12202B" stroke-width="3"/>
      <rect x="112" y="124" width="6" height="3" transform="rotate(-20 112 124)" fill="#2E7D32"/>
      <rect x="148" y="128" width="6" height="3" transform="rotate(25 148 128)" fill="#2E7D32"/>
      <rect x="128" y="138" width="6" height="3" transform="rotate(10 128 138)" fill="#2E7D32"/>
    """),

    "garlic-aglio-pasta": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#7D2E28"/>
      <path d="M0 0 H126 L92 260 H0 Z" fill="#2D6A4F"/>
      <circle cx="204" cy="56" r="40" fill="#E6B655"/>
      <rect x="0" y="182" width="260" height="78" fill="#F7EFE5"/>
      <ellipse cx="130" cy="176" rx="102" ry="42" fill="#FFFFFF" stroke="#1C0E0D" stroke-width="4.5"/>
      <ellipse cx="130" cy="174" rx="76" ry="26" fill="#F4EFE6"/>
      <path d="M58 164 C56 110 204 110 202 164 C194 188 66 188 58 164 Z" fill="#F2C14E" stroke="#1C0E0D" stroke-width="4"/>
      <path d="M70 156 Q130 124 190 156" fill="none" stroke="#C98A1C" stroke-width="4" stroke-linecap="round"/>
      <path d="M68 168 Q130 144 192 168" fill="none" stroke="#C98A1C" stroke-width="4" stroke-linecap="round"/>
      <path d="M84 140 Q130 118 176 140" fill="none" stroke="#FFF2B2" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M76 174 Q130 162 184 174" fill="none" stroke="#B57816" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="104" cy="126" rx="23" ry="11" transform="rotate(-18 104 126)" fill="#8C2F39" stroke="#1C0E0D" stroke-width="3"/>
      <path d="M90 126 Q104 122 118 126" fill="none" stroke="#F4D3D8" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="152" cy="132" rx="24" ry="11" transform="rotate(14 152 132)" fill="#732029" stroke="#1C0E0D" stroke-width="3"/>
      <path d="M136 132 Q152 128 168 132" fill="none" stroke="#F4D3D8" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="128" cy="148" r="5.5" fill="#FCE588" stroke="#8C5818" stroke-width="2"/>
      <circle cx="146" cy="156" r="5" fill="#FCE588" stroke="#8C5818" stroke-width="2"/>
      <circle cx="114" cy="160" r="2.5" fill="#DC2626"/>
      <circle cx="164" cy="150" r="2.5" fill="#DC2626"/>
      <path d="M120 116 Q128 96 136 114 Q146 100 148 118 Q132 124 120 116 Z" fill="#2D6A4F" stroke="#1C0E0D" stroke-width="2.5"/>
    """),

    "cassava-truffle-fries": svg_wrap("""
      <rect x="0" y="0" width="260" height="260" fill="#266150"/>
      <path d="M132 0 H260 V260 H88 Z" fill="#E07A38"/>
      <circle cx="58" cy="60" r="40" fill="#F2CC49"/>
      <rect x="0" y="184" width="260" height="76" fill="#F5F1E3"/>
      <ellipse cx="130" cy="192" rx="100" ry="30" fill="#FFFFFF" stroke="#0F221C" stroke-width="4.5"/>
      <polygon points="62,174 88,92 108,96 84,180" fill="#F2B830" stroke="#0F221C" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="94,182 116,80 138,84 116,184" fill="#F9CF48" stroke="#0F221C" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="122,180 156,94 176,102 142,186" fill="#E59E24" stroke="#0F221C" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="50,152 142,138 144,158 52,170" fill="#F9CF48" stroke="#0F221C" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M164 152 H214 L208 192 H170 Z" fill="#0038A8" stroke="#0F221C" stroke-width="3.5"/>
      <ellipse cx="189" cy="152" rx="25" ry="9" fill="#FFFDF7" stroke="#0F221C" stroke-width="3"/>
      <path d="M78 124 Q94 106 106 122 Q92 136 78 124 Z" fill="#4EA832" stroke="#0F221C" stroke-width="2.5"/>
      <path d="M180 148 Q192 134 202 148 Q190 158 180 148 Z" fill="#4EA832" stroke="#0F221C" stroke-width="2"/>
    """),
}


def svg_to_mvg(svg_xml: str, scale: float = 4.0) -> str:
    """Translate clean SVG primitives into ImageMagick MVG vector instructions."""
    root = ET.fromstring(svg_xml)
    lines = [
        "push graphic-context",
        f"viewbox 0 0 {int(260 * scale)} {int(260 * scale)}",
        f"scale {scale},{scale}",
    ]

    for elem in root:
        tag = elem.tag.split("}")[-1]
        a = elem.attrib
        lines.append("push graphic-context")

        fill = a.get("fill")
        if fill == "none":
            lines.append("fill none")
        elif fill:
            lines.append(f"fill '{fill}'")

        if "fill-opacity" in a:
            lines.append(f"fill-opacity {a['fill-opacity']}")

        stroke = a.get("stroke")
        if stroke == "none":
            lines.append("stroke none")
        elif stroke:
            lines.append(f"stroke '{stroke}'")
        else:
            lines.append("stroke none")

        if "stroke-opacity" in a:
            lines.append(f"stroke-opacity {a['stroke-opacity']}")
        if "stroke-width" in a:
            lines.append(f"stroke-width {a['stroke-width']}")
        if "stroke-linecap" in a:
            lines.append(f"stroke-linecap {a['stroke-linecap']}")
        if "stroke-linejoin" in a:
            lines.append(f"stroke-linejoin {a['stroke-linejoin']}")

        if "transform" in a:
            m = re.match(r"rotate\(([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\)", a["transform"])
            if m:
                ang, cx, cy = float(m.group(1)), float(m.group(2)), float(m.group(3))
                lines.append(f"translate {cx},{cy}")
                lines.append(f"rotate {ang}")
                lines.append(f"translate {-cx},{-cy}")

        if tag == "rect":
            x = float(a.get("x", 0))
            y = float(a.get("y", 0))
            w = float(a["width"])
            h = float(a["height"])
            rx = float(a.get("rx", 0))
            if rx > 0:
                lines.append(f"roundrectangle {x},{y} {x + w},{y + h} {rx},{rx}")
            else:
                lines.append(f"rectangle {x},{y} {x + w},{y + h}")
        elif tag == "circle":
            cx = float(a["cx"])
            cy = float(a["cy"])
            r = float(a["r"])
            lines.append(f"circle {cx},{cy} {cx + r},{cy}")
        elif tag == "ellipse":
            cx = float(a["cx"])
            cy = float(a["cy"])
            rx = float(a["rx"])
            ry = float(a["ry"])
            lines.append(f"ellipse {cx},{cy} {rx},{ry} 0,360")
        elif tag == "line":
            lines.append(f"line {a['x1']},{a['y1']} {a['x2']},{a['y2']}")
        elif tag == "polygon":
            pts = a["points"].strip()
            lines.append(f"polygon {pts}")
        elif tag == "path":
            d = a["d"].strip()
            lines.append(f'path "{d}"')

        lines.append("pop graphic-context")

    lines.append("pop graphic-context")
    return "\n".join(lines) + "\n"


def render_all() -> None:
    for item_id, svg_content in ARTWORKS.items():
        out_png = OUT_DIR / f"{item_id}.png"
        mvg_content = svg_to_mvg(svg_content, scale=4.0)
        # Render at 1040x1040 via inline MVG then downsample 50% for crisp anti-aliasing
        subprocess.run(
            [
                "convert",
                "-size",
                "1040x1040",
                "xc:none",
                "-draw",
                mvg_content,
                "-resize",
                "520x520",
                "-strip",
                str(out_png),
            ],
            check=True,
        )
        print(f"Generated {out_png} ({out_png.stat().st_size} bytes)")


if __name__ == "__main__":
    render_all()
