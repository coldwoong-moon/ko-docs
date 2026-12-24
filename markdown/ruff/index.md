<!-- 원문: https://docs.astral.sh/ruff/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->


# Ruff

[![Ruff](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/astral-sh/ruff/main/assets/badge/v2.json)](https://github.com/astral-sh/ruff)
[![image](https://img.shields.io/pypi/v/ruff.svg)](https://pypi.python.org/pypi/ruff)
[![image](https://img.shields.io/pypi/l/ruff.svg)](https://github.com/astral-sh/ruff/blob/main/LICENSE)
[![image](https://img.shields.io/pypi/pyversions/ruff.svg)](https://pypi.python.org/pypi/ruff)
[![Actions status](https://github.com/astral-sh/ruff/workflows/CI/badge.svg)](https://github.com/astral-sh/ruff/actions)
[![Discord](https://img.shields.io/badge/Discord-%235865F2.svg?logo=discord&logoColor=white)](https://discord.com/invite/astral-sh)

[**문서**](https://docs.astral.sh/ruff/) | [**플레이그라운드**](https://play.ruff.rs/)

Rust로 작성된 매우 빠른 Python 린터이자 코드 포매터입니다.

<p align="center">
  <picture align="center">
    <source media="(prefers-color-scheme: dark)" srcset="https://user-images.githubusercontent.com/1309177/232603514-c95e9b0f-6b31-43de-9a80-9e844173fd6a.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://user-images.githubusercontent.com/1309177/232603516-4fb4892d-585c-4b20-b810-3db9161831e4.svg">
    <img alt="벤치마크 결과를 보여주는 막대그래프." src="https://user-images.githubusercontent.com/1309177/232603516-4fb4892d-585c-4b20-b810-3db9161831e4.svg">
  </picture>
</p>

<p align="center">
  <i>CPython 코드베이스를 처음부터 린트하기.</i>
</p>

- ⚡️ 기존 린터(Flake8 등)와 포매터(Black 등)보다 10~100배 빠름
- 🐍 `pip`으로 설치 가능
- 🛠️ `pyproject.toml` 지원
- 🤝 Python 3.15 호환
- ⚖️ [Flake8](faq.md#how-does-ruffs-linter-compare-to-flake8), [isort](faq.md#how-does-ruffs-import-sorting-compare-to-isort), [Black](faq.md#how-does-ruffs-formatter-compare-to-black)을 바로 대체할 수 있는 동등성
- 📦 변경되지 않은 파일을 다시 분석하지 않는 내장 캐싱
- 🔧 자동 오류 수정을 위한 수정 지원(예: 사용되지 않는 임포트를 자동으로 제거)
- 📏 flake8-bugbear 같은 널리 쓰이는 Flake8 플러그인을 네이티브로 다시 구현한 것을 포함하여
    [900개가 넘는 내장 규칙](https://docs.astral.sh/ruff/rules/)
- ⌨️ [VS Code](https://github.com/astral-sh/ruff-vscode) 및 [그 외](editors/setup.md)를 위한 자체 [편집기 통합](editors/index.md)
- 🌎 [계층적이고 단계적으로 적용되는 구성](configuration.md#config-file-discovery)으로 모노레포에 적합

Ruff는 하나의 공통 인터페이스 뒤에 더 많은 기능을 통합하면서도 다른 도구보다 몇 자릿수 더 빠른 것을 목표로 합니다.

Ruff는 [Flake8](https://pypi.org/project/flake8/)(과 수십 개의 플러그인), [Black](https://github.com/psf/black),
[isort](https://pypi.org/project/isort/), [pydocstyle](https://pypi.org/project/pydocstyle/),
[pyupgrade](https://pypi.org/project/pyupgrade/), [autoflake](https://pypi.org/project/autoflake/) 등을 대체하는 데 사용할
수 있으며, 어떤 개별 도구보다도 수십 배에서 수백 배 빠르게 실행됩니다.

Ruff는 활발하게 개발되고 있으며 다음과 같은 주요 오픈 소스 프로젝트에서 사용됩니다.

- [Apache Airflow](https://github.com/apache/airflow)
- [Apache Superset](https://github.com/apache/superset)
- [FastAPI](https://github.com/tiangolo/fastapi)
- [Hugging Face](https://github.com/huggingface/transformers)
- [Pandas](https://github.com/pandas-dev/pandas)
- [SciPy](https://github.com/scipy/scipy)

Ruff는 [uv](https://github.com/astral-sh/uv)와 [ty](https://github.com/astral-sh/ty)를 만든 [Astral](https://astral.sh)의
지원을 받습니다.

[출시 게시물](https://astral.sh/blog/announcing-astral-the-company-behind-ruff)이나 최초의
[프로젝트 발표](https://notes.crmarsh.com/python-tooling-could-be-much-much-faster)를 읽어 보세요.

## 추천사

[FastAPI](https://github.com/tiangolo/fastapi)를 만든
[**Sebastián Ramírez**](https://twitter.com/tiangolo/status/1591912354882764802):

> Ruff가 너무 빨라서 가끔은 실제로 실행되어 코드를 검사하고 있는지 확인하려고 일부러 코드에 버그를 넣어 봅니다.

[Elementl](https://www.elementl.com/)의 창립자이자 [GraphQL](https://graphql.org/)의 공동 창시자인
[**Nick Schrock**](https://twitter.com/schrockn/status/1612615862904827904):

> Ruff가 판도를 바꾸는 이유는 무엇일까요? 무엇보다도 거의 1000배 빠르기 때문입니다. 말 그대로입니다. 오타가 아닙니다. 가장 큰
> 모듈(dagster 자체, 25만 줄)에서 pylint는 M1의 코어 4개로 병렬화해도 약 2.5분이 걸립니다. _전체_ 코드베이스에 ruff를 실행하면
> 0.4초가 걸립니다.

[Bokeh](https://github.com/bokeh/bokeh/)의 공동 창시자이자 [Conda](https://docs.conda.io/en/latest/)의 원저자인
[**Bryan Van de Ven**](https://github.com/bokeh/bokeh/pull/12605):

> 제 컴퓨터에서 Ruff는 flake8보다 ~150~200배 빠르며, 저장소 전체를 검사하는 데 ~20초가 아니라 ~0.2초가 걸립니다. 로컬 개발의 삶의
> 질이 엄청나게 향상되었습니다. 실제 커밋 훅으로 추가할 만큼 충분히 빨라서 정말 좋습니다.

[isort](https://github.com/PyCQA/isort)를 만든
[**Timothy Crosley**](https://twitter.com/timothycrosley/status/1606420868514877440):

> 방금 첫 프로젝트를 Ruff로 전환했습니다. 지금까지 단점은 하나뿐입니다. 너무 빨라서 일부러 오류를 넣어 볼 때까지 작동하고 있다고
> 믿을 수 없었습니다.

[Zulip](https://github.com/zulip/zulip)의 수석 개발자인 [**Tim Abbott**](https://github.com/zulip/zulip/pull/23431#issuecomment-1302557034)([여기](https://github.com/astral-sh/ruff/issues/465#issuecomment-1317400028)에도 있음):

> 이건 말도 안 되게 빠릅니다... `ruff`는 놀랍습니다.

