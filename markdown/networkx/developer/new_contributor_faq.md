<!-- 원문: https://networkx.org/documentation/stable/developer/new_contributor_faq.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 새 기여자를 위한 FAQ

오픈 소스 개발을 처음 접하는 사람과 NetworkX에 처음 기여하는 사람이 자주 묻는 질문 모음입니다.

## Q: 오픈 소스가 처음인데 NetworkX에 기여하고 싶습니다. 어떻게 시작하나요?

NetworkX에 기여하려면 세 가지가 필요합니다.

> 1. 소스 코드
> 2. 개발 환경
> 3. 기여하고 싶은 내용에 대한 아이디어

1단계와 2단계는 [개발 워크플로](contribute.md#dev-workflow)에서 자세히 다룹니다. 3단계에 대한 일반적인 답은 없습니다. NetworkX를 개선하는 방법은 새 알고리즘 추가, 기존 알고리즘 개선, 테스트 스위트 개선(예: 테스트 커버리지 향상), 문서 개선 등 다양합니다. 시작할 곳을 찾는 “가장 좋은” 방법은 자신의 개인적인 관심사를 따르는 것입니다! 그래도 어디서 시작할지 아이디어를 얻기 위해 확인해 볼 만한 곳은 다음과 같습니다.

> - [이슈 트래커](https://github.com/networkx/networkx/issues)에는 알려진 버그와 기능 요청이 나열되어 있습니다.
> - [알고리즘 토론](https://github.com/networkx/networkx/discussions/categories/algorithms)에는 사용자가 원하지만 아직 NetworkX에 포함되지 않은 알고리즘의 목록이 있습니다.

## Q: 관심 있는 이슈를 찾았는데, 저에게 배정해 줄 수 있나요?

NetworkX는 일반적으로 기여자에게 이슈를 배정하지 않습니다. 이슈 트래커에서 작업하고 싶은 이슈나 기능 요청을 찾았다면 먼저 이슈 스레드를 확인해 연결된 풀 리퀘스트가 있는지 살펴보세요. 없다면 자유롭게 새 PR을 열어 이슈를 해결하세요. 허락을 구할 필요는 없습니다. 그리고 이제 여러분이 작업 중이라는 것을 다른 사람들이 알 수 있도록 PR 댓글에서 이슈 번호를 언급하는 것을 잊지 마세요!

## Q: 갤러리에 예제를 기여하려면 어떻게 하나요?

예제 갤러리는 기여하기에 아주 좋은 곳이며, NetworkX를 사용하는 흥미로운 응용이나 시각화가 있다면 특히 그렇습니다. 갤러리는 `examples/` 디렉터리에 저장된 Python 스크립트로부터 sphinx-gallery를 사용해 생성됩니다.

예를 들어 [`원형 레이아웃`](../reference/generated/networkx.drawing.layout.circular_layout.md#networkx.drawing.layout.circular_layout "networkx.drawing.layout.circular_layout")을 사용해 [`완전 그래프`](../reference/generated/networkx.generators.classic.complete_graph.md#networkx.generators.classic.complete_graph "networkx.generators.classic.complete_graph")를 시각화하는 예제를 기여하고 싶다고 합시다. [개발 환경 설정](contribute.md#dev-workflow) 절차를 이미 따랐다고 가정하고, 새 브랜치를 만드는 것부터 시작합니다.

```bash
git checkout -b complete-graph-circular-layout-example
```

참고

일반적으로 무엇을 작업하고 있는지 기억하기 쉽도록 브랜치에 설명적인 이름을 붙이는 것이 좋습니다.

이제 예제 작업을 시작할 수 있습니다. 원형 레이아웃 아이디어를 계속 이어가면, `examples/drawing`에 다음 내용으로 `plot_circular_layout.py`라는 파일을 만들 수 있습니다:

```python
import networkx as nx
import matplotlib.pyplot as plt

G = nx.complete_graph(10)  # A complete graph with 10 nodes
nx.draw_networkx(G, pos=nx.circular_layout(G))
```

참고

예제가 정확히 어디에 속하는지 분명하지 않을 수 있습니다. 이 원형 레이아웃 예제는 매우 단순하므로 `examples/basic`에 속할 수도 있습니다. 시각화를 다루므로 `examples/drawing`에 두는 것도 타당합니다. 잘 모르겠더라도 걱정하지 마세요. 이런 질문은 리뷰 과정에서 해결됩니다.

이제 기여 내용을 리뷰받을 준비가 되었습니다. [풀 리퀘스트를 생성](https://docs.github.com/en/github/collaborating-with-issues-and-pull-requests/creating-a-pull-request)하면 `complete-graph-circular-layout-example` 브랜치의 변경 사항을 다른 NetworkX 개발자에게 보여 줄 수 있습니다.

더 보기

풀 리퀘스트를 만드는 방법에 대한 자세한 내용은 [개발자 가이드](contribute.md#dev-workflow)에 있습니다.

## Q: 특정 함수를 작업하고 싶습니다. 소스 코드에서 어떻게 찾나요?

[개발 워크플로 설정](contribute.md#dev-workflow) 안내를 따랐다고 가정하면, 특정 함수나 클래스가 **소스 코드**의 어디에 정의되어 있는지 알아내는 방법은 여러 가지입니다.

예를 들어 [`kamada_kawai_layout`](../reference/generated/networkx.drawing.layout.kamada_kawai_layout.md#networkx.drawing.layout.kamada_kawai_layout "networkx.drawing.layout.kamada_kawai_layout") 함수를 변경하는 데 관심이 있어서 어디에 정의되어 있는지 알아야 한다고 합시다. IPython 터미널에서는 `?`를 사용할 수 있으며, 소스 파일은 `File:` 필드에 표시됩니다.

```ipython3
In [1]: import networkx as nx
In [2]: nx.kamada_kawai_layout?
```

```text
Signature: <clipped for brevity>
Docstring: <clipped for brevity>
File: ~/networkx/networkx/drawing/layout.py
Type: function
```

`grep`이나 `git grep` 같은 명령줄 유틸리티도 매우 유용합니다. 예를 들어 NetworkX 소스 디렉터리에서 다음과 같이 합니다.

```bash
$ grep -r "def kamada_kawai_layout" .
./networkx/drawing/layout.py:def kamada_kawai_layout(
```

## Q: 새 알고리즘을 포함할지 결정하는 정책은 무엇인가요?

NetworkX에 새 알고리즘을 포함하는 명시적인 기준을 정한 공식 정책은 없습니다. 새 알고리즘은 출판되었고 다른 사람들이 인용하고 있다면 포함될 가능성이 더 높습니다. 인용 횟수보다 더 중요한 것은 제안된 추가 사항이 프로젝트의 [사명과 가치](values.md#mission-and-values)에 얼마나 잘 맞는가입니다.

테스트도 알고리즘을 포함할지 결정하는 중요한 요소입니다. 예상되는 동작을 보여 주는 철저한 테스트를 포함한 제안은 리뷰하기가 훨씬 쉬우므로 더 빠르게 진행될 가능성이 높습니다.

참고

*철저하다*는 것은 *모든 것을 망라한다*는 뜻이 아닙니다. 단위 테스트는 양보다 질이 훨씬 중요합니다. 철저한 테스트는 다음과 같은 질문을 다루어야 합니다.

- 알고리즘이 여러 그래프 유형(무방향, 방향, 다중 그래프)을 지원하는가?
- 연결되지 않은 입력이나 자기 루프가 있는 그래프에서 알고리즘은 어떻게 동작하는가?
- 문헌에 서술된 명시적인 테스트 사례 중 테스트 스위트에 넣을 수 있는 것이 있는가?
