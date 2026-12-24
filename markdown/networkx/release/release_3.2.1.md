<!-- 원문: https://networkx.org/documentation/stable/release/release_3.2.1.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 3.2.1

릴리스 날짜: 2023년 10월 28일

Python 3.9, 3.10, 3.11, 3.12를 지원합니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](../auto_examples/index.md#examples-gallery)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## API 변경 사항

- Disallow negative number of nodes in `complete_multipartite_graph` ([#7057](https://github.com/networkx/networkx/pull/7057)).

## 개선 사항

- Add Tadpole graph ([#6999](https://github.com/networkx/networkx/pull/6999)).

## 버그 수정

- Fix listing of release notes on Releases page ([#7030](https://github.com/networkx/networkx/pull/7030)).
- Fix syntax warning from bad escape sequence ([#7034](https://github.com/networkx/networkx/pull/7034)).
- Fix triangles to avoid using `is` to compare nodes ([#7041](https://github.com/networkx/networkx/pull/7041)).
- Fix error message for `nx.mycielski_graph(0)` ([#7056](https://github.com/networkx/networkx/pull/7056)).
- Disallow negative number of nodes in `complete_multipartite_graph` ([#7057](https://github.com/networkx/networkx/pull/7057)).

## 문서

- Update release process ([#7029](https://github.com/networkx/networkx/pull/7029)).
- fix extendability function name in bipartite.rst ([#7042](https://github.com/networkx/networkx/pull/7042)).
- Minor doc cleanups to remove doc build warnings ([#7048](https://github.com/networkx/networkx/pull/7048)).

## 유지 관리

- fix: Explicitly check for None/False in edge_attr during import from np ([#6825](https://github.com/networkx/networkx/pull/6825)).
- Add favicon ([#7043](https://github.com/networkx/networkx/pull/7043)).
- Remove unused code resistance_distance ([#7053](https://github.com/networkx/networkx/pull/7053)).
- Fix names of small graphs ([#7055](https://github.com/networkx/networkx/pull/7055)).
- Improve error messages for misconfigured backend treatment ([#7062](https://github.com/networkx/networkx/pull/7062)).

## 기타

- Update convert_matrix.py ([#7018](https://github.com/networkx/networkx/pull/7018)).

## 기여자

이 릴리스에 추가된 저자 8명(알파벳순):

- [@peijenburg](https://github.com/peijenburg)
- AKSHAYA MADHURI ([@akshayamadhuri](https://github.com/akshayamadhuri))
- Dan Schult ([@dschult](https://github.com/dschult))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Jonas Otto ([@ottojo](https://github.com/ottojo))
- Jordan Matelsky ([@j6k4m8](https://github.com/j6k4m8))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))

이 릴리스에 추가된 리뷰어 6명(알파벳순):

- [@peijenburg](https://github.com/peijenburg)
- Dan Schult ([@dschult](https://github.com/dschult))
- Jarrod Millman ([@jarrodmillman](https://github.com/jarrodmillman))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))
- Stefan van der Walt ([@stefanv](https://github.com/stefanv))

_이 목록은 자동으로 생성되며, 완전하지 않거나 중복이 있을 수 있습니다._
