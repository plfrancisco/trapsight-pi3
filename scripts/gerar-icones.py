"""Gera os ícones PNG do TrapSight (símbolo Mosca T) a partir da geometria do símbolo.

A geometria é a mesma de `frontend/public/icons/logo.svg` (grade de 120 x 120):
duas asas inclinadas formam a barra do T, o corpo é a haste e a lente fica no encontro.
Se o desenho mudar, ajuste as duas fontes e rode de novo.

Uso (precisa do Pillow, que já está no ambiente do backend):

    backend/.venv/Scripts/python.exe scripts/gerar-icones.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

DESTINO = Path(__file__).resolve().parent.parent / "frontend" / "public" / "icons"

# Desenha em 4x e reduz no fim, para bordas suaves.
SUPER = 4

TOPO = (0x7A, 0xF5, 0xCF)
BASE = (0x1F, 0xAE, 0x86)
ESCURO = (0x06, 0x20, 0x1A, 255)
LENTE = (0x5E, 0xEE, 0xC4, 255)
BORDA_LUZ = (255, 255, 255, 97)

# Extensão vertical do símbolo na grade de 120 (usada para centralizá-lo).
CENTRO_X = 60.0
CENTRO_Y = 58.5
LARGURA_SIMBOLO = 92.0


def _gradiente(tamanho: int) -> Image.Image:
    degrade = Image.linear_gradient("L").resize((tamanho, tamanho))
    return ImageOps.colorize(degrade, TOPO, BASE).convert("RGBA")


def _camada_simbolo(tamanho: int, escala: float, dx: float, dy: float) -> Image.Image:
    lado = tamanho * SUPER

    def ponto(valor: float, deslocamento: float) -> float:
        return (valor * escala + deslocamento) * SUPER

    camada = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    raio_asa = 11 * escala * SUPER

    # (x, y, ângulo anti-horário no Pillow, pivô x, pivô y) na grade de 120.
    for x, y, angulo, pivo_x, pivo_y in ((14, 28, 13, 62, 40), (48, 28, -13, 58, 40)):
        asa = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
        ImageDraw.Draw(asa).rounded_rectangle(
            (ponto(x, dx), ponto(y, dy), ponto(x + 58, dx), ponto(y + 22, dy)),
            radius=raio_asa,
            fill=ESCURO,
        )
        asa = asa.rotate(
            angulo,
            center=(ponto(pivo_x, dx), ponto(pivo_y, dy)),
            resample=Image.Resampling.BICUBIC,
        )
        camada = Image.alpha_composite(camada, asa)

    desenho = ImageDraw.Draw(camada)
    desenho.rounded_rectangle(
        (ponto(48, dx), ponto(30, dy), ponto(72, dx), ponto(94, dy)),
        radius=12 * escala * SUPER,
        fill=ESCURO,
    )
    for raio, cor in ((9, LENTE), (4, ESCURO)):
        desenho.ellipse(
            (
                ponto(60 - raio, dx),
                ponto(46 - raio, dy),
                ponto(60 + raio, dx),
                ponto(46 + raio, dy),
            ),
            fill=cor,
        )
    return camada


def _reduzir(imagem: Image.Image, tamanho: int) -> Image.Image:
    return imagem.resize((tamanho, tamanho), Image.Resampling.LANCZOS)


def icone_arredondado(tamanho: int) -> Image.Image:
    """Ícone 'any': quadrado de cantos arredondados sobre fundo transparente."""
    lado = tamanho * SUPER
    unidade = lado / 120
    base = _gradiente(lado)

    mascara = Image.new("L", (lado, lado), 0)
    ImageDraw.Draw(mascara).rounded_rectangle((0, 0, lado - 1, lado - 1), radius=30 * unidade, fill=255)
    base.putalpha(mascara)

    luz = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    ImageDraw.Draw(luz).rounded_rectangle(
        (1.5 * unidade, 1.5 * unidade, lado - 1.5 * unidade, lado - 1.5 * unidade),
        radius=28.5 * unidade,
        outline=BORDA_LUZ,
        width=round(2 * unidade),
    )
    base = Image.alpha_composite(base, luz)
    base = Image.alpha_composite(base, _camada_simbolo(tamanho, tamanho / 120, 0, 0))
    return _reduzir(base, tamanho)


def icone_sangrado(tamanho: int, proporcao: float) -> Image.Image:
    """Ícone de fundo cheio (sem transparência), com o símbolo menor e centralizado."""
    escala = proporcao * tamanho / LARGURA_SIMBOLO
    dx = tamanho / 2 - CENTRO_X * escala
    dy = tamanho / 2 - CENTRO_Y * escala
    base = _gradiente(tamanho * SUPER)
    base = Image.alpha_composite(base, _camada_simbolo(tamanho, escala, dx, dy))
    return _reduzir(base, tamanho).convert("RGB")


def main() -> None:
    DESTINO.mkdir(parents=True, exist_ok=True)
    arquivos = {
        "icon-512.png": icone_arredondado(512),
        "icon-192.png": icone_arredondado(192),
        # A área segura do Android é um círculo de 80% do ícone: o símbolo fica em 60%.
        "icon-maskable-512.png": icone_sangrado(512, 0.60),
        # O iOS arredonda sozinho e não aceita transparência.
        "apple-touch-icon.png": icone_sangrado(180, 0.62),
    }
    for nome, imagem in arquivos.items():
        imagem.save(DESTINO / nome, optimize=True)
        print(f"{nome}: {imagem.size[0]}x{imagem.size[1]}")


if __name__ == "__main__":
    main()
