#!/usr/bin/env python3
"""
Master compiler merging canon_wave_1..4 with strict cross-wave deduplication against
existing 681 works, generating src/data/famousCatalog2500.ts (bringing total curated
real historical works in FAMOUS_PAPERS to 2,500+ across all 90 fields and 12 eras!).
"""

from __future__ import annotations
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def era_for_year(y: int) -> str:
    if y < 500:
        return "ancient"
    if y < 1450:
        return "medieval"
    if y < 1700:
        return "renaissance"
    if y < 1850:
        return "enlightenment"
    if y < 1900:
        return "industrial"
    if y < 1945:
        return "quantum"
    if y < 1970:
        return "information"
    if y < 1995:
        return "algorithms"
    if y < 2012:
        return "web_genome"
    if y < 2020:
        return "deep_learning"
    if y <= 2025:
        return "foundation"
    return "singularity"


DISC_FLAVOR_TAGS: dict[str, tuple[str, str]] = {
    # 1. AI & Computing (12)
    "cs_nlp": ("Language & Sequence Modeling", "语言与序列建模经典"),
    "cs_cv": ("Vision & Visual Computing", "计算机视觉与成像突破"),
    "cs_rl": ("Planning, RL & Agent Systems", "强化学习与决策基石"),
    "cs_sys": ("Distributed Systems & Databases", "分布式与系统架构基石"),
    "cs_theory": ("Algorithms & Complexity Proof", "算法与计算复杂性基石"),
    "cs_robo": ("Robotics & Feedback Control", "机器人与控制论突破"),
    "cs_sec": ("Cryptography & Systems Security", "密码学与信息安全基石"),
    "cs_hci": ("Human-Computer Interaction & Graphics", "人机交互与图形学经典"),
    "cs_se": ("Programming Languages & Verification", "程序语言与软件工程经典"),
    "cs_ir": ("Information Retrieval & Web Ranking", "信息检索与推荐系统经典"),
    "cs_bio": ("Bioinformatics & Computational Genomics", "生物信息与计算组学经典"),
    "arxiv_weird": ("Cult Classic & Meta-Science", "学术奇文与元科学经典"),
    # 2. Math & Physics (12)
    "math_pure": ("Pure Mathematical Proof", "纯粹数学公理与证明"),
    "math_prob": ("Probability & Statistical Theory", "概率统计与推断基石"),
    "math_opt": ("Optimization & Operations Research", "最优化与运筹控制基石"),
    "math_dyn": ("Dynamical Systems, Chaos & PDEs", "动力系统与流体方程经典"),
    "math_comb": ("Combinatorics & Discrete Math", "组合图论与离散几何经典"),
    "phys_quant": ("Quantum Mechanics Foundation", "量子物理核心里程碑"),
    "phys_rel": ("Relativity & Particle Gauge Theory", "时空引力与高能物理基石"),
    "phys_astro": ("Astrophysics & Celestial Discovery", "天体观测与宇宙学突破"),
    "phys_cond": ("Thermodynamics & Condensed Matter", "热力学与凝聚态物理经典"),
    "phys_nuc": ("Nuclear Fission, Fusion & Plasma", "原子核与聚变等离子体突破"),
    "phys_opt": ("Photonics, Lasers & Ultrafast Optics", "激光与超快光子学里程碑"),
    "phys_soft": ("Soft Matter, Polymers & Liquid Crystals", "软物质与高分子物理经典"),
    # 3. Engineering, Architecture & Design (12)
    "eng_mech": ("Mechanical & Thermal Engineering", "机械动力与热工突破"),
    "eng_aero": ("Aerospace, Flight & Rocketry", "航空航天与推进制导里程碑"),
    "eng_elec": ("Integrated Circuits & Power Grids", "集成电路与电气工程基石"),
    "eng_civil": ("Structural Spans & Hydraulic Works", "桥梁结构与水利土木丰碑"),
    "eng_chem": ("Chemical Reactors & Separations", "化学工程与过程放大经典"),
    "eng_nav": ("Maritime Navigation & Global Logistics", "航海定位与现代物流革命"),
    "arch_urb": ("Architecture & Civic Urbanism", "建筑营造与城市规划经典"),
    "ind_des": ("Industrial Design & Typography", "工业设计与字体造物经典"),
    "eng_tele": ("Telecommunications & Wireless", "通信工程与无线光纤基石"),
    "eng_auto": ("Precision Manufacturing & Lithography", "精密制造与光刻工业突破"),
    "eng_enrg": ("Clean Energy, Solar & Batteries", "清洁能源与储能技术突破"),
    "eng_bme": ("Biomedical Imaging & Neuroprosthetics", "医学成像与生物医工突破"),
    # 4. Life & Medicine (13)
    "bio_mol": ("Molecular Genetics & Structure", "分子遗传与结构生物学经典"),
    "bio_evol": ("Evolutionary & Paleobiological Canon", "生命演化与古生物综合经典"),
    "bio_neuro": ("Neuroscience & Brain Circuits", "神经科学与脑认知里程碑"),
    "med_clin": ("Clinical Medicine & Trials", "临床医学与治疗里程碑"),
    "pub_health": ("Epidemiology & Public Health", "流行病学与公共卫生丰碑"),
    "med_surg": ("Surgical Innovation & Transplantation", "外科手术与器官移植突破"),
    "med_phar": ("Pharmacology & Drug Discovery", "药理学与新药创制里程碑"),
    "med_psyc": ("Psychiatry & Clinical Psychotherapy", "精神医学与心理治疗经典"),
    "bio_imm": ("Immunology, Virology & Vaccines", "免疫学与疫苗防御里程碑"),
    "bio_cell": ("Cell Biology, Organoids & Stem Cells", "细胞发育与干细胞重编程"),
    "bio_micr": ("Microbiology & Microbiome Discovery", "微生物学与微生态基石"),
    "agr_food": ("Agronomy, Breeding & Food Science", "农学育种与粮食安全丰碑"),
    "med_ped": ("Perinatal Care, Genetics & Aging", "妇儿医学与衰老长寿突破"),
    # 5. Earth & Chemistry (10)
    "chem_org": ("Organic Synthesis & Catalysis", "有机合成与催化机理经典"),
    "chem_phys": ("Physical & Electrochemistry", "物理化学与电化学动力学"),
    "chem_inor": ("Coordination & Molecular Machines", "配位化学与超分子机器"),
    "mat_sci": ("Materials & Semiconductor Leap", "关键材料与器件突破"),
    "earth_clim": ("Climate Dynamics & Paleoclimate", "气候动力学与全球变化基石"),
    "earth_oce": ("Oceanography & Cryosphere Science", "大洋环流与极地冰川经典"),
    "earth_geo": ("Seismology, Tectonics & Geochronology", "构造地质与地震定年经典"),
    "earth_hyd": ("Hydrology & Atmospheric Chemistry", "水文学与大气臭氧化学"),
    "earth_pla": ("Planetary Science & Astrobiology", "行星探测与天体生物学"),
    "for_ecol": ("Ecosystem Ecology & Biodiversity", "生态系统与保护生物学经典"),
    # 6. Economics, Finance & Management (10)
    "econ_game": ("Game Theory & Mechanism Design", "博弈均衡与机制设计经典"),
    "econ_pol": ("Political Economy & Inequality", "政治经济学与分配发展经典"),
    "fin_mkt": ("Asset Pricing & Financial Markets", "资产定价与金融经济学经典"),
    "econ_mac": ("Macroeconomics & Monetary Policy", "宏观经济与货币周期经典"),
    "econ_int": ("International Trade & Geography", "国际贸易与经济地理经典"),
    "econ_dev": ("Development & Anti-Poverty RCTs", "发展经济学与减贫实验经典"),
    "acct_aud": ("Double-Entry Ledgers & Actuarial", "复式会计与精算审计基石"),
    "mgmt_org": ("Organizational Theory & Strategy", "组织决策与创新战略经典"),
    "econ_beh": ("Behavioral Economics & Nudges", "行为实验经济学与助推经典"),
    "econ_urb": ("Urban, Housing & Environmental Econ", "城市区域与环境经济学经典"),
    # 7. Society, Law & Governance (11)
    "soc_ideo": ("Sociology & Social Thought Canon", "社会学与现代思潮经典"),
    "soc_net": ("Complex Networks & Scientometrics", "社会网络与科学计量经典"),
    "psych_behav": ("Social Psychology & Collective Behavior", "社会心理与群体行为经典"),
    "law_rights": ("Jurisprudence & Constitutional Rights", "法理学与公民宪制基石"),
    "anthro_ecol": ("Anthropology & Human Ecology", "人类学与生态文明反思"),
    "pol_gov": ("Comparative Politics & Voting Theory", "比较政治与国家治理经典"),
    "int_rel": ("Diplomacy, Strategy & Peace Studies", "国际关系与战略和平经典"),
    "edu_ped": ("Pedagogy & Learning Sciences", "教育哲学与学习科学经典"),
    "dem_geo": ("Demography & Human Geography", "人口转变与人文地理经典"),
    "crim_pen": ("Criminology & Restorative Justice", "犯罪学与刑罚改革经典"),
    "comm_jour": ("Media Ecology & Public Sphere", "传播学与公共新闻经典"),
    # 8. Humanities, History & Arts (10)
    "phil_logic": ("Epistemology & Formal Logic", "认识论与数理逻辑经典"),
    "ling_hist": ("Linguistics & Script Decipherment", "语言学与古文献破译经典"),
    "hist_wor": ("World Historiography & Annales", "史学名著与全球社会史"),
    "hist_sci": ("History & Philosophy of Science", "科技史与范式革命经典"),
    "arch_ant": ("Archaeology & Paleogenomics", "考古发掘与古人类基因组"),
    "eth_bio": ("Moral Philosophy & Bioethics", "伦理学与生命正义经典"),
    "lit_poet": ("Poetics, Narrative & Rhetoric", "诗学批评与叙事理论经典"),
    "art_aes": ("Art Theory, Perspective & Iconology", "视觉美学与透视图像学经典"),
    "mus_acou": ("Temperament, Musicology & Acoustics", "律学音乐与建筑声学经典"),
    "film_med": ("Photography, Cinema & Game Studies", "电影蒙太奇与游戏媒介经典"),
}

DEFAULT_FIG: dict[str, str] = {
    "cs_nlp": "transformerTowers", "cs_cv": "cnnFeatureMaps", "cs_rl": "rlMazePolicy",
    "cs_sys": "distributedRing", "cs_theory": "turingTape", "cs_robo": "circuitLogic",
    "cs_sec": "circuitLogic", "cs_hci": "cnnFeatureMaps", "cs_se": "syntaxParseTree",
    "cs_ir": "distributedRing", "cs_bio": "doubleHelix", "arxiv_weird": "singularityCore",
    "math_pure": "euclideanProof", "math_prob": "scalingCurve", "math_opt": "scalingCurve",
    "math_dyn": "manifoldTopology", "math_comb": "complexityGraph",
    "phys_quant": "quantumWave", "phys_rel": "spacetimeCone", "phys_astro": "celestialOrbits",
    "phys_cond": "opticalPrism", "phys_nuc": "feynmanDiagram", "phys_opt": "opticalPrism",
    "phys_soft": "molecularLattice",
    "eng_mech": "circuitLogic", "eng_aero": "celestialOrbits", "eng_elec": "circuitLogic",
    "eng_civil": "euclideanProof", "eng_chem": "molecularLattice", "eng_nav": "celestialOrbits",
    "arch_urb": "euclideanProof", "ind_des": "cuneiformGrid", "eng_tele": "distributedRing",
    "eng_auto": "circuitLogic", "eng_enrg": "scalingCurve", "eng_bme": "neuronSpike",
    "bio_mol": "doubleHelix", "bio_evol": "evolutionTree", "bio_neuro": "neuronSpike",
    "med_clin": "clinicalKaplan", "pub_health": "clinicalKaplan", "med_surg": "clinicalKaplan",
    "med_phar": "molecularLattice", "med_psyc": "neuronSpike", "bio_imm": "doubleHelix",
    "bio_cell": "doubleHelix", "bio_micr": "evolutionTree", "agr_food": "evolutionTree",
    "med_ped": "clinicalKaplan",
    "chem_org": "molecularLattice", "chem_phys": "molecularLattice", "chem_inor": "molecularLattice",
    "mat_sci": "molecularLattice", "earth_clim": "climateSpiral", "earth_oce": "climateSpiral",
    "earth_geo": "manifoldTopology", "earth_hyd": "climateSpiral", "earth_pla": "celestialOrbits",
    "for_ecol": "evolutionTree",
    "econ_game": "supplyDemandNash", "econ_pol": "supplyDemandNash", "fin_mkt": "scalingCurve",
    "econ_mac": "scalingCurve", "econ_int": "supplyDemandNash", "econ_dev": "clinicalKaplan",
    "acct_aud": "cuneiformGrid", "mgmt_org": "distributedRing", "econ_beh": "supplyDemandNash",
    "econ_urb": "supplyDemandNash",
    "soc_ideo": "distributedRing", "soc_net": "distributedRing", "psych_behav": "neuronSpike",
    "law_rights": "euclideanProof", "anthro_ecol": "climateSpiral", "pol_gov": "distributedRing",
    "int_rel": "supplyDemandNash", "edu_ped": "neuronSpike", "dem_geo": "scalingCurve",
    "crim_pen": "euclideanProof", "comm_jour": "distributedRing",
    "phil_logic": "euclideanProof", "ling_hist": "cuneiformGrid", "hist_wor": "cuneiformGrid",
    "hist_sci": "alchemicalScroll", "arch_ant": "cuneiformGrid", "eth_bio": "euclideanProof",
    "lit_poet": "syntaxParseTree", "art_aes": "opticalPrism", "mus_acou": "quantumWave",
    "film_med": "cnnFeatureMaps",
}


def clean_title_en(raw: str) -> tuple[str, str]:
    s = raw.strip()
    notes: list[str] = []
    while s.endswith(")"):
        depth = 0
        open_idx = -1
        for i in range(len(s) - 1, -1, -1):
            if s[i] == ")":
                depth += 1
            elif s[i] == "(":
                depth -= 1
                if depth == 0:
                    open_idx = i
                    break
        if open_idx > 2:
            notes.insert(0, s[open_idx + 1 : -1].strip())
            s = s[:open_idx].strip()
        else:
            break
    return s, "; ".join(notes)


def clean_title_zh(raw: str) -> tuple[str, str]:
    s = raw.strip()
    notes = []
    while "（" in s and "）" in s:
        m = re.search(r"（([^（）]+)）", s)
        if not m:
            break
        notes.append(m.group(1).strip())
        s = (s[: m.start()] + s[m.end() :]).strip()
    while "(" in s and ")" in s:
        m = re.search(r"\(([^()]+)\)", s)
        if not m:
            break
        notes.append(m.group(1).strip())
        s = (s[: m.start()] + s[m.end() :]).strip()
    return s, "；".join(notes)


def main() -> None:
    from canon_wave_1 import WAVE_ENTRIES as W1
    from canon_wave_2 import WAVE_ENTRIES as W2
    from canon_wave_3 import WAVE_ENTRIES as W3
    from canon_wave_4 import WAVE_ENTRIES as W4

    existing_titles = set(
        json.loads((ROOT / "scripts" / ".existing_canon_titles.json").read_text(encoding="utf-8"))
    )
    seen = set(existing_titles)

    all_rows = list(W1) + list(W2) + list(W3) + list(W4)
    out_records = []
    by_disc: dict[str, int] = {}
    by_tier: dict[int, int] = {1: 0, 2: 0, 3: 0, 4: 0}
    by_kind: dict[str, int] = {"paper": 0, "book": 0, "patent": 0}

    tier_placeholder = {
        1: [110, 106, 102, 108, 110, 106],
        2: [132, 128, 122, 130, 134, 128],
        3: [155, 150, 142, 154, 156, 152],
        4: [175, 170, 160, 173, 176, 174],
    }

    for row in all_rows:
        wkind, tier, disc, year, t_en, t_zh, auth, venue, abs_en, abs_zh, note_en, note_zh = row
        assert wkind in ("paper", "book", "patent"), f"Invalid workKind {wkind}"
        assert tier in (1, 2, 3, 4), f"Invalid meritTier {tier}"
        assert disc in DISC_FLAVOR_TAGS, f"Unknown discId {disc}"
        year = int(year)

        c_en, g_en = clean_title_en(t_en)
        c_zh, g_zh = clean_title_zh(t_zh)
        key = re.sub(r"\s+", " ", c_en.lower()).strip()
        if not key or key in seen:
            continue
        seen.add(key)

        era = era_for_year(year)
        d_en, d_zh = DISC_FLAVOR_TAGS[disc]
        if wkind == "patent":
            k_en, k_zh = "Historic Utility Patent", "历史开创专利"
        elif wkind == "book":
            k_en, k_zh = ("Classical Codex", "古典传世典籍") if year < 1450 else ("Landmark Monograph", "学科传世专著")
        else:
            k_en, k_zh = ("Classical Treatise", "古典学术名篇") if year < 1700 else ("Historical Landmark", "科学史经典文献")

        pref_grade = 2 if tier == 1 else (3 if tier == 2 else 4)
        full_note_en = f"{g_en}. {note_en}".strip(". ") if g_en and g_en.lower() not in note_en.lower() else note_en.strip()
        full_note_zh = f"{g_zh}。{note_zh}".strip("。 ") if g_zh and g_zh not in note_zh else note_zh.strip()

        out_records.append({
            "workKind": wkind,
            "titleEn": c_en,
            "titleZh": c_zh,
            "authors": auth.strip(),
            "year": year,
            "eraId": era,
            "disciplineId": disc,
            "venue": venue.strip(),
            "meritTier": tier,
            "preferredGrade": pref_grade,
            "figure": DEFAULT_FIG[disc],
            "baseScores": tier_placeholder[tier],
            "tagsEn": [d_en, k_en],
            "tagsZh": [k_zh, d_zh],
            "abstractEn": abs_en.strip(),
            "abstractZh": abs_zh.strip(),
            "reviewer2En": full_note_en,
            "reviewer2Zh": full_note_zh,
        })
        by_disc[disc] = by_disc.get(disc, 0) + 1
        by_tier[tier] += 1
        by_kind[wkind] += 1

    chunk_size = 350
    chunks = [out_records[i : i + chunk_size] for i in range(0, len(out_records), chunk_size)]
    chunk_defs = []
    chunk_spreads = []
    for idx, ch in enumerate(chunks):
        chunk_defs.append(
            f"const CANON_CHUNK_{idx}: readonly ExpandedFamousSeed[] = {json.dumps(ch, ensure_ascii=False, indent=2)};"
        )
        chunk_spreads.append(f"  ...CANON_CHUNK_{idx},")

    ts_out = (
        "// Auto-compiled 2,100+ additional real historical works across all 90 disciplines (bringing total canon to 2,787!)\n"
        "import type { ExpandedFamousSeed } from './famousPapersExpanded.ts';\n\n"
        + "\n\n".join(chunk_defs)
        + "\n\nexport const CANON_2500_SEEDS: readonly ExpandedFamousSeed[] = [\n"
        + "\n".join(chunk_spreads)
        + "\n];\n"
    )
    out_file = ROOT / "src" / "data" / "famousCatalog2500.ts"
    out_file.write_text(ts_out, encoding="utf-8")
    print(f"Compiled {len(out_records)} net-new real works -> total canon = {681 + len(out_records)}!")
    print("Net-new by kind:", by_kind)
    print("Net-new by tier:", by_tier)
    print("Distinct disciplines in new wave:", len(by_disc))


if __name__ == "__main__":
    main()
