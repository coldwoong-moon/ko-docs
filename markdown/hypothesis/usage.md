<!-- 원문: https://hypothesis.readthedocs.io/en/latest/usage.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# Hypothesis를 사용하는 프로젝트

Hypothesis는 [매주 400만 번 넘게](https://pypistats.org/packages/hypothesis) 다운로드되며, [2023년에 PSF가 조사한 Python 사용자의 5% 이상](https://lp.jetbrains.com/python-developers-survey-2023/)이 사용했습니다!

다음과 같은 주목할 만한 오픈 소스 프로젝트가 Hypothesis를 사용해 코드를 테스트합니다. [pytorch](https://github.com/pytorch/pytorch), [jax](https://github.com/jax-ml/jax), [PyPy](https://github.com/pypy/pypy), [numpy](https://github.com/numpy/numpy), [pandas](https://github.com/pandas-dev/pandas), [attrs](https://github.com/python-attrs/attrs), [chardet](https://github.com/chardet/chardet), [bidict](https://github.com/jab/bidict), [xarray](https://github.com/pydata/xarray), [array-api-tests](https://github.com/data-apis/array-api-tests), [pandera](https://github.com/unionai-oss/pandera), [ivy](https://github.com/ivy-llc/ivy), [zenml](https://github.com/zenml-io/zenml), [mercurial](https://www.mercurial-scm.org/), [qutebrowser](https://github.com/qutebrowser/qutebrowser), [dry-python/returns](https://github.com/dry-python/returns), [argon2_cffi](https://github.com/hynek/argon2-cffi), [axelrod](https://github.com/Axelrod-Python/Axelrod), [hyper-h2](https://github.com/python-hyper/h2), [MDAnalysis](https://github.com/MDAnalysis/mdanalysis), [napari](https://github.com/napari/napari), [natsort](https://github.com/SethMMorton/natsort), [vdirsyncer](https://github.com/pimutils/vdirsyncer), [pyrsistent](https://github.com/tobgu/pyrsistent). [GitHub에서 Hypothesis로 테스트하는 수천 개의 프로젝트](https://github.com/HypothesisWorks/hypothesis/network/dependents)를 더 찾을 수 있습니다.

Hypothesis를 매우 다양한 라이브러리와 데이터 형식에 통합하는 [자체 확장](extras.md)과 [서드파티 확장](extensions.md)도 수십 가지 있습니다.

## Hypothesis에 관한 연구 논문

Hypothesis와 속성 기반 테스트에 관해 더 읽어 보고 싶나요? Hypothesis는 여러 연구 논문의 주제가 되었습니다.

1. [Hypothesis: A new approach to property-based testing](https://doi.org/10.21105/joss.01891) (2019)*
2. [Test-Case Reduction via Test-Case Generation: Insights from the Hypothesis Reducer](https://doi.org/10.4230/LIPIcs.ECOOP.2020.13) (2020)*
3. [Deriving semantics-aware fuzzers from web API schemas](https://dl.acm.org/doi/10.1145/3510454.3528637) (2022)*
4. [Tyche: Making Sense of PBT Effectiveness](https://dl.acm.org/doi/10.1145/3654777.3676407) (2024)*
5. [An Empirical Evaluation of Property-Based Testing in Python](https://dl.acm.org/doi/10.1145/3764068) (2025)
6. [Agentic Property-Based Testing: Finding Bugs Across the Python Ecosystem](https://doi.org/10.48550/arXiv.2510.09907) (2025)*

* *저자 목록에 Hypothesis 유지관리자가 한 명 이상 포함됨*
