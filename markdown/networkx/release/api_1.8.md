<!-- 원문: https://networkx.org/documentation/stable/release/api_1.8.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.8

릴리스 날짜: 2013년 7월 28일

## 주요 내용

- 더 빠른(선형 시간) 그래프 실현 가능성(graphicality) 검사와 Havel-Hakimi 그래프 생성기
- 유향 라플라시안 행렬 생성기
- Katz 중심성 알고리즘
- 모든 단순 경로를 생성하는 함수
- 셰이프파일 리더 개선
- 이분 그래프의 더 유연한 가중 투영
- DAG의 더 빠른 위상 정렬, 자손과 조상
- 힘 기반 레이아웃의 스케일링 매개변수

## 버그 수정

- 유향 그래프의 평균 가중 연결도 오류, 자기 루프가 있는 정규화 라플라시안의 올바른 처리, 단일 노드 그래프의 부하 매개 중심성, dfs/bfs 트리에서 누락된 고립 노드, l1을 사용한 HITS 정규화, 자기 루프가 있는 그래프의 밀도 처리
- Matplotlib에서 현재 figure 상태를 더 깔끔하게 처리, Pajek 파일에 더 이상 문제를 일으키는 헤더 줄을 쓰지 않음, GEXF 파일의 기본 alpha 값, yEd GraphML의 곡선 간선 읽기

이 릴리스에서 종료된 이슈(추가된 기능과 버그 수정)의 전체 세부 사항은 <https://github.com/networkx/networkx/issues?milestone=1&page=1&state=closed> 를 참고하세요

## API 변경 사항

- 라플라시안 함수는 이제 모두 행렬을 반환합니다. 행렬에서 numpy 배열을 얻으려면 L = nx.laplacian_matrix(G).A를 사용하세요.
- is_directed_acyclic_graph()는 이제 무향 그래프에 대해 (예외를 발생시키는 대신) false를 반환합니다.
- simple_cycles()가 반환하는 사이클에는 되풀이되는 마지막 노드가 포함되지 않습니다.
