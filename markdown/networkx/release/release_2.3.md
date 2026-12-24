<!-- 원문: https://networkx.org/documentation/stable/release/release_2.3.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.3

릴리스 날짜: 2019년 4월 11일

Python 3.5, 3.6, 3.7을 지원합니다. Python 3만 지원하는 첫 릴리스입니다.

NetworkX 2.3의 릴리스를 알리게 되어 기쁩니다! NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](https://networkx.org/documentation/latest/auto_examples/index.html)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 6개월 동안 30명의 기여자가 92개가 넘는 풀 리퀘스트로 작업한 결과입니다. 주요 내용은 다음과 같습니다.

- Python 2 지원을 중단했습니다. 더 이상 Python 2.7을 지원하지 않으며, 이전에는 사용할 수 없었던 Python 3 기능을 활용하도록 코드를 바꾸기 시작할 것입니다.
- 몇 가지 도덕 그래프(moral graph) 분석 함수를 추가했습니다.
- connectionstyle 매개변수를 통해 곡선 화살표를 사용하는 matplotlib 그리기를 할 수 있습니다.
- matplotlib 플롯에서 눈금과 축 레이블을 제거합니다.
- Harary 그래프의 새 생성기 두 개
- 이중 Barabasi-Albert 모델을 추가했습니다.
- VoteRank 알고리즘을 추가했습니다.
- 균등 색칠 알고리즘을 추가했습니다.
- 평면 레이아웃 알고리즘을 추가했습니다.
- 레 미제라블 네트워크 예제
- JavaScript 예제 갱신

## 개선

- 기본 색을 색각 이상자가 구별하기 쉬운 색으로 변경합니다.
- 많은 버그 수정과 문서 개선
- simple_cycles의 속도 향상
- GML, GEXF, Graphml과 같은 다양한 형식 읽기의 개선
- 서브클래스에서 node_attr_dict_factory에 접근할 수 있게 합니다.

## API 변경 사항

- 같은 유형의 빈 그래프를 만들기 위한 G.fresh_copy() 메커니즘(v2.0에서 도입)은 pickle 등과 잘 어울리지 않습니다. 그래서 그것이 필요하게 만들었던 코드를 제거했습니다. 대신 더 자연스러운 G.__class__() 구문을 사용해 G와 같은 유형의 빈 그래프를 얻어야 합니다.

## 사용 중단

- Graph.fresh_copy() 메서드 대신 이제 Graph.__class__()를 사용해야 합니다.
- ReverseView 클래스를 제거했으며 reverse_view() 함수를 사용합니다.

## 기여자

- Mike Babst
- Jonathan Barnoud
- Scott Chow
- Jon Crall
- Clayton A Davis
- Michaël Defferrard
- Fredrik Erlandsson
- Eyal
- Tanay Gahlot
- Matthew Gilbert
- Øyvind Heddeland Instefjord
- Hongwei Jin
- Kieran
- Dongkwan Kim
- Julien Klaus
- Warren W. Kretzschmar
- Elias Kuthe
- Eric Ma
- Christoph Martin
- Jarrod Millman
- Issa Moradnejad
- Moradnejad
- Niema Moshiri
- Ramil Nugmanov
- Jens P
- Benjamin Peterson
- Edward L Platt
- Matteo Pozza
- Antoine Prouvost
- Mickaël Schoentgen
- Dan Schult
- Johannes Schulte
- Mridul Seth
- Weisheng Si
- Utkarsh Upadhyay
- damianos
- guidoeco
- jeanfrancois8512
- komo-fr
- last2sword
