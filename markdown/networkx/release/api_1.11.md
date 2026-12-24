<!-- 원문: https://networkx.org/documentation/stable/release/api_1.11.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.11

릴리스 날짜: 2016년 1월 30일

Python 3.5 지원을 추가하고 Python 3.2 지원을 중단했습니다.

## 주요 내용

Pydot 기능이 이제 pydotplus를 사용합니다. 일부 시스템에서의 설치를 수정하고 appveyor로 테스트합니다. 레이아웃 루틴의 기본 center와 scale을 복원합니다. 예제에서 심볼릭 링크를 없애는 것을 포함해 다양한 문서를 수정합니다. 이제 readthedocs.org에서 autosummary를 사용해 문서를 빌드할 수 있습니다.

### API 변경 사항

- [[#1930](https://github.com/networkx/networkx/pull/1930)] 더 이상 nx_agraph와 nx_pydot을 최상위 네임스페이스로 임포트하지 않습니다. networkx 안에서 `nx.nx_agraph.write_dot`과 같이 접근하거나 `from networkx.drawing.nx_agraph import write_dot`으로 임포트할 수 있습니다.
- [[#1750](https://github.com/networkx/networkx/pull/1750)] 이제 모든 레이아웃 함수에서 center와 scale 인수를 사용할 수 있습니다. 기본값은 v1.9의 값으로 되돌아갑니다(원형 레이아웃에서는 center가 원점이고, 나머지 레이아웃에서는 정의역이 [0, scale)입니다).
- [[#1924](https://github.com/networkx/networkx/pull/1924)] pydot 인터페이스로 그릴 때 사용하는 pydot을 pydotplus로 대체합니다.
- [[#1888](https://github.com/networkx/networkx/pull/1888)] Python3.2 지원을 Python 3.5 지원으로 대체합니다.

### 기타 변경 사항

- [[#1763](https://github.com/networkx/networkx/pull/1763)] Windows 시스템에서 설치를 자동으로 테스트하도록 appveyor를 설정합니다. 이러한 설치를 돕기 위해 예제의 심볼릭 링크를 제거합니다.

sphinx가 오류나 경고 없이 문서를 빌드할 수 있도록 doc_string의 많은 오타를 수정합니다.

requirements.txt를 변경해 readthedocs.org에서 문서가 자동으로 빌드되게 합니다
