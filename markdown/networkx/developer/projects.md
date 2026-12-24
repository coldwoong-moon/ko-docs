<!-- 원문: https://networkx.org/documentation/stable/developer/projects.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 멘토링 프로젝트

이 페이지는 NetworkX 프로젝트에 기여하는 데 관심이 있는 기여자가 작업할 수 있는 멘토링 프로젝트 아이디어 목록을 관리합니다. 관심 있는 다른 아이디어가 있다면 [NetworkX GitHub 토론 페이지](https://github.com/networkx/networkx/discussions)에서 자유롭게 제안해 주세요

이 아이디어들은 Google Summer of Code, Outreachy, NumFOCUS Small Development Grants, 대학 강의 또는 프로젝트 학점(대학이 오픈 소스 기여를 학점으로 인정하는 경우)을 위한 프로젝트로 사용할 수 있습니다. NetworkX 조직 아래에서 참여하는 멘티와 기여자는 매주 작업 진행 상황을 공유하고 1시간짜리 주간 회의에서 피드백을 받아야 합니다. 기여자에게 이것이 어렵다면 다른 방법을 찾기 위해 더 논의할 수 있습니다.

수업에서 도구를 개발하고 그 결과를 NetworkX에 기여하게 하는 데 관심이 있는 교수라면 여러분의 제출을 환영합니다! 프로젝트의 잠재적 소재로 기존 함수를 다시 작성하거나 개선하는 것을 고려해 보시기를 권합니다. 기존 도구를 바탕으로 개선하는 작업에는 단순히 새 코드를 작성하는 것이 아니라 코드를 읽고 평가하고 작성하는 일이 포함됩니다. 또한 학생들이 서로의 PR을 리뷰하는 것도 권장합니다. 멘토링과 학습에 도움이 되는 환경에서 학생들이 여러분의 개인 포크에 PR을 제출하고, 논의하고, 리뷰하게 할 수 있습니다. 브랜치가 병합할 준비가 되면 NetworkX 주 저장소에 제출할 수 있습니다. 이렇게 하면 수업 안의 논의를 더 넓은 NetworkX 리뷰 과정과 분리하여 둘 다 관리하고 읽기 쉽게 만드는 데 도움이 됩니다. 이러한 활동을 계획할 때 자유롭게 저희에게 연락해 주세요.

## NetworkX에 cookie-cutter 백엔드 저장소 만들기

- 초록: NetworkX는 최근 [Python 엔트리 포인트](https://packaging.python.org/en/latest/specifications/entry-points/)에 기반한 백엔드 [플러그인](https://en.wikipedia.org/wiki/Plug-in_(computing)) 시스템을 도입했습니다. 이 프로젝트는 개발자가 자신만의 NetworkX 백엔드를 쉽게 만들 수 있도록 돕는 템플릿 백엔드 저장소를 개발하는 것을 목표로 합니다. 이 템플릿은 NetworkX 백엔드 패키지가 갖추어야 할 필수, 선택, 추가 기능과 요구 사항을 명확히 구분합니다. 개발자는 이 템플릿 백엔드를 포크한 다음, 지원하려는 알고리즘의 백엔드 구현을 지정된 위치에 추가하기만 하면 되고, 백엔드의 선택 기능이나 추가 기능을 활성화하거나 채택하려는 경우가 아니라면 백엔드의 다른 모든 측면을 설정하는 일은 신경 쓰지 않아도 되기를 기대합니다. 다음과 같이 시작할 수 있습니다.

  - 영감을 얻기 위해 [nx-j4f](https://github.com/Schefflera-Arboricola/nx-j4f)(더미 백엔드)와 [nx-parallel](https://github.com/networkx/nx-parallel)(간단한 백엔드)을 살펴보기
  - backends와 [구성](../reference/configs.md#configs) 문서를 읽고 이해하기

  위 문서들은 그다지 잘 작성되어 있지 않으므로, 이해하기 어려운 부분이 있으면 자유롭게 질문하거나 이슈를 열어 주세요.
- 권장 기술: Python, 적극적으로 나서서 깊이 파고들어 NetworkX의 디스패치 메커니즘을 이해하려는 의지, 피드백을 받아들이고 작업을 반복해서 개선하는 능력.
- 예상 결과물: NetworkX 조직에 있는, “포크할 준비가 된” 포괄적인 백엔드 템플릿.
- 예상 소요 시간: 약 350시간의 프로젝트
- 난이도: 중간
- 관심 있는 멘토: [@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola), [@dschult](https://github.com/dschult/)

## nx-parallel에 당황스러울 정도로 병렬적인(embarrassingly parallel) 그래프 알고리즘 추가하기

- 초록: [nx-parallel](https://github.com/networkx/nx-parallel)은 [joblib](https://joblib.readthedocs.io/en/latest/index.html)을 사용해 병렬 그래프 알고리즘을 구현하는 NetworkX 백엔드입니다. 현재는 NetworkX [알고리즘 중 일부만 nx-parallel에 구현](https://github.com/networkx/nx-parallel?tab=readme-ov-file#algorithms-in-nx-parallel)되어 있습니다. 기여자는 NetworkX에 구현된 [다양한 그래프 알고리즘](../reference/algorithms/index.md#algorithms)에서 [당황스러울 정도로 병렬적인](https://en.wikipedia.org/wiki/Embarrassingly_parallel) 그래프 알고리즘을 찾아 nx-parallel에 병렬 구현을 작성해야 합니다. 다음을 살펴보는 것으로 시작할 수 있습니다.

  - 영감을 얻기 위한 nx-parallel의 기존 알고리즘 구현
  - Joblib 문서: [당황스러울 정도로 병렬적인 for 루프](https://joblib.readthedocs.io/en/latest/parallel.html)

  자세한 내용은 [Issue#82](https://github.com/networkx/nx-parallel/issues/82)에서 확인하세요.
- 권장 기술: Python, 적극적으로 나서서 깊이 파고들어 nx-parallel의 인프라를 이해하려는 의지, 피드백을 받아들이고 작업을 반복해서 개선하는 능력.
- 예상 결과물: nx-parallel에 구현된 병렬 그래프 알고리즘 3개(약 175시간) 또는 7개(약 350시간).
- 난이도: 중간
- 관심 있는 멘토: [@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola), [@dschult](https://github.com/dschult/)

## NetworkX에 구현된 알고리즘에 대한 교육용 대화형 노트북

- 초록: NetworkX에는 [다양한 알고리즘](../reference/algorithms/index.md#algorithms)이 구현되어 있습니다. 알고리즘은 잘 문서화되어 있지만 알고리즘의 바탕이 되는 아이디어에 대한 설명은 빠져 있는 경우가 많습니다. 우리는 이러한 설명을 모으고, 아이디어를 명확히 설명하고 알고리즘을 실험적으로 탐구하는 Jupyter 노트북을 작성하여 <https://github.com/networkx/notebooks> 에 게시하고자 합니다. 목표는 독자에게 표준 네트워크 과학 및 그래프 이론 알고리즘의 이면에 대한 더 깊은 시각을 제공하고 주제를 더 깊이 파고들도록 격려하는 것입니다.
- 권장 기술: Python, Jupyter 노트북, 그래프 알고리즘.
- 예상 결과물: NetworkX의 독자와 사용자에게 네트워크 알고리즘을 설명하고 탐구하는 대화형 Jupyter 노트북 모음. 예를 들어 [기하 생성기 모델](https://networkx.org/nx-guides/)에 대한 노트북을 참고하세요
- 난이도: 작업하고 싶은 알고리즘에 따라 다릅니다.
- 관심 있는 멘토: [@rossbar](https://github.com/rossbar/), [@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola)
- 예상 소요 시간: 이 프로젝트는 중간 규모 프로젝트(약 175시간)나 대규모 프로젝트(약 350시간)가 될 수 있습니다. 기여자는 중간 기간 프로젝트의 경우 교육용 대화형 노트북 2-3개, 장기 프로젝트의 경우 노트북 4-5개를 기여해야 합니다.

## ISMAGS 동형 계산을 위한 Python 라이브러리 통합하기

- 초록: Sandia Labs의 한 팀이 ISMAGS 동형 루틴의 원래 Java 구현을 Python으로 변환했습니다. 이들은 관심이 있다면 그 코드를 NetworkX에 통합하라고 우리에게 제안했습니다. 우리는 누군가가 현재 제공하는 ISMAGS 코드와 이 새 라이브러리의 코드를 익히고, 앞으로 NetworkX에 포함할 가장 좋은 조합이 무엇인지 알아내기를 원합니다. 이는 도구들로 이루어진 두 개의 별도 서브패키지일 수도 있고, 더 가능성이 높게는 두 코드의 조합이거나, 각각의 좋은 기능을 결합한 세 번째 형태일 수도 있습니다.
- 권장 기술: Python, 그래프 알고리즘.
- 예상 결과물: ISMAGS를 NetworkX에 가장 잘 통합하는 방법에 대한 계획과 그 통합을 수행하는 코드.
- 관심 있는 멘토: [@dschult](https://github.com/dschult/), [@rossbar](https://github.com/rossbar/)
- 예상 소요 시간: 이 프로젝트는 10주 전일제 프로젝트입니다(약 350시간).

## 중심성 아틀라스

- 초록: 이 프로젝트의 목표는 네트워크 중심성 척도에 대한 포괄적인 리뷰를 만드는 것입니다. 중심성은 네트워크 과학의 핵심 개념이며 여러 분야에 걸쳐 많은 응용이 있습니다. NetworkX는 다양한 유형의 [네트워크 중심성](../reference/algorithms/centrality.md)을 측정하는 많은 함수를 제공합니다. 개별 중심성 함수는 보통 docstring에 잘 설명되어 있지만(물론 개선의 여지는 항상 있습니다!), 현재 중심성에 대한 큰 그림을 보여 주는 개요는 없습니다. 또한 많은 중심성 척도가 서로 밀접하게 관련되어 있지만 이러한 관계를 설명하는 문서가 없습니다.
- 권장 기술: Python, 문헌 조사, 기술 문서 작성
- 예상 결과물: 네트워크 중심성 척도의 개요와 응용을 제공하는 실행 가능한 문서. 가능한 결과물에는 `nx-guides`(위 참고)를 위한 글, 중심성 척도를 위한 예제 갤러리 등이 포함됩니다(이에 국한되지 않습니다).
- 관심 있는 멘토: [@dschult](https://github.com/dschult/), [@rossbar](https://github.com/rossbar/), [@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola)
- 예상 소요 시간: 유동적이지만, 높은 품질의 리뷰 글에는 몇 달간의 전념하는 연구가 필요할 것으로 예상됩니다(약 350시간).

# 완료된 프로젝트

- **[Revisiting and expanding nx-parallel](https://github.com/Schefflera-Arboricola/blogs/tree/main/networkx/GSoC24)**
    - 프로그램: Google Summer of Code 2024
    - 기여자: [@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola)
    - 제안서 링크: [GSoC 2024: Revisiting and expanding nx-parallel](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2024-Revisiting-and-expanding-nx-parallel.pdf)
- **`Unifying the Visualization Interface for NetworkX`**
    - 프로그램: CZI(Chan-Zuckerberg Initiative) 2024 지원금으로 지원
    - 기여자: [@mjschwenne](https://github.com/mjschwenne)
    - 요약: 기존 그리기 함수들을, 모든 그리기 어트리뷰트를 NetworkX Graph 객체에 저장하는 단일 함수로 리팩터링했습니다.
- **[VF2++ algorithm for graph isomorphism](https://github.com/networkx/networkx/pull/5788)**
    - 프로그램: Google Summer of Code 2022
    - 기여자: [@kpetridis24](https://github.com/kpetridis24/)
    - 제안서 링크: [GSoC 2022: VF2++ Algorithm](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2022-VF2plusplus-isomorphism.pdf)
- **[Louvain community detection algorithm](https://github.com/networkx/networkx/pull/4929)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@z3y50n](https://github.com/z3y50n/)
    - 제안서 링크: [GSoC 2021: Community Detection Algorithms](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2021-Community-Detection-Algorithms.pdf)
- **[Asadpour algorithm for directed travelling salesman problem](https://github.com/networkx/networkx/pull/4740)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@mjschwenne](https://github.com/mjschwenne/)
    - 제안서 링크: [GSoC 2021: Asadpour algorithm](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2021-Asadpour-Asymmetric-Traveling%20Salesman-Problem.pdf)
- **교육용 노트북: [Directed acyclic graphs and topological sort](https://github.com/networkx/nx-guides/pull/44)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@vdshk](https://github.com/vdshk)
- **교육용 노트북: [Graph assortativity](https://github.com/networkx/nx-guides/pull/42) 및 [Network flow analysis and Dinitz algorithm](https://github.com/networkx/nx-guides/pull/46)**
    - 프로그램: Google Summer of Code 2021
    - 기여자: [@harshal-dupare](https://github.com/harshal-dupare/)
- **NetworkX용 애드온 시스템: [NetworkX-Metis](https://github.com/networkx/networkx-metis)**
    - 프로그램: Google Summer of Code 2015
    - 기여자: [@OrkoHunter](https://github.com/OrkoHunter/)
    - 제안서 링크: [GSoC 2015: Add On System for NetworkX](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2015-Add-on-system-for-NetworkX.md)
- **[NetworkX 2.0 API](https://networkx.org/documentation/latest/release/migration_guide_from_1.x_to_2.0.html)**
    - 프로그램: Google Summer of Code 2015
    - 기여자: [@MridulS](https://github.com/MridulS/)
    - 제안서 링크: [GSoC 2015: NetworkX 2.0 API](https://github.com/networkx/archive/blob/main/proposals-gsoc/GSoC-2015-NetworkX-2.0-api.md)
