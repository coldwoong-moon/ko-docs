<!-- 원문: https://networkx.org/documentation/stable/release/release_3.6.1.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# networkx 3.6.1

networkx 3.6.1의 릴리스를 알리게 되어 기쁩니다!

## API 변경 사항

- Add spectral bipartition community finding and greedy bipartition using node swaps ([#8347](https://github.com/networkx/networkx/pull/8347)).

## 개선 사항

- Nodelists for `from_biadjacency_matrix` ([#7993](https://github.com/networkx/networkx/pull/7993)).
- Add spectral bipartition community finding and greedy bipartition using node swaps ([#8347](https://github.com/networkx/networkx/pull/8347)).
- Fix draw_networkx_nodes with list node_shape and add regression test ([#8363](https://github.com/networkx/networkx/pull/8363)).

## 버그 수정

- Fix: allow graph subclasses to have additional arguments ([#8369](https://github.com/networkx/networkx/pull/8369)).

## 문서

- DOC: Improve benchmarking readme ([#8358](https://github.com/networkx/networkx/pull/8358)).
- DOC: More details re: RC releases in the release process devdocs ([#8346](https://github.com/networkx/networkx/pull/8346)).
- DOC: clarify difference between G.nodes/G.nodes() and G.edges/G.edges() in tutorial ([#8300](https://github.com/networkx/networkx/pull/8300)).
- DOC: Add blurb to contributor guide about drawing tests ([#8370](https://github.com/networkx/networkx/pull/8370)).
- DOC: Fix underline lens in docstrings ([#8371](https://github.com/networkx/networkx/pull/8371)).
- Rolling back shortest paths links ([#8373](https://github.com/networkx/networkx/pull/8373)).

## 유지 관리

- MAINT: Replace string literal with comment ([#8359](https://github.com/networkx/networkx/pull/8359)).
- Bump actions/checkout from 5 to 6 in the actions group ([#8360](https://github.com/networkx/networkx/pull/8360)).
- pin python 3.14 to be version 3.14.0 until dataclasses are fixed ([#8365](https://github.com/networkx/networkx/pull/8365)).
- Blocklist Python 3.14.1 ([#8372](https://github.com/networkx/networkx/pull/8372)).

## 기타

- TST: add tests for unsupported graph types in MST algorithms ([#8353](https://github.com/networkx/networkx/pull/8353)).
- TST: clean up isomorphism tests ([#8364](https://github.com/networkx/networkx/pull/8364)).

## 기여자

이 릴리스에 추가된 저자 10명(알파벳순):

- [@Aka2210](https://github.com/Aka2210)
- [@jfinkels](https://github.com/jfinkels)
- [@NaorTIRAM](https://github.com/NaorTIRAM)
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- Alejandro Candioti ([@amcandio](https://github.com/amcandio))
- Colman Bouton ([@LorentzFactor](https://github.com/LorentzFactor))
- Dan Schult ([@dschult](https://github.com/dschult))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))

이 릴리스에 추가된 리뷰어 9명(알파벳순):

- [@Aka2210](https://github.com/Aka2210)
- Aditi Juneja ([@Schefflera-Arboricola](https://github.com/Schefflera-Arboricola))
- Alejandro Candioti ([@amcandio](https://github.com/amcandio))
- Colman Bouton ([@LorentzFactor](https://github.com/LorentzFactor))
- Dan Schult ([@dschult](https://github.com/dschult))
- Erik Welch ([@eriknw](https://github.com/eriknw))
- Gilles Peiffer ([@Peiffap](https://github.com/Peiffap))
- Mridul Seth ([@MridulS](https://github.com/MridulS))
- Ross Barnowski ([@rossbar](https://github.com/rossbar))

_이 목록은 자동으로 생성되며, 완전하지 않거나 중복이 있을 수 있습니다._
