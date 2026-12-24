<!-- 원문: https://hypothesis.readthedocs.io/en/latest/development.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# Hypothesis 개발

Hypothesis 개발은 [David R. MacIver](https://www.drmaciver.com)와 [Zac Hatfield-Dodds](https://zhd.dev)가 관리합니다. 각각 최초 작성자와 수석 메인테이너입니다.

*하지만* Hypothesis의 기능을 무급으로 개발하는 일은 이 역할에 포함되지 않습니다. 프로젝트의 리더로서 맡은 역할은 다음과 같습니다.

1. 다른 사람들이 Hypothesis의 기능을 개발하도록 돕기
2. 버그와 그 밖의 코드 건강 문제 고치기
3. 문서 개선하기
4. 전반적인 릴리스 관리 작업
5. 프로젝트의 전체 로드맵 계획하기
6. 다른 사람이 맡기에 너무 크거나 깊이가 있는 작업을 후원받아 개발하기

따라서 모든 새 기능은 후원을 받거나 다른 누군가가 구현해야 합니다. 그렇기는 해도 메인테이너 팀은 풀 리퀘스트를 이끌고 사람들이 새 기능을 작성하도록 돕는 데 적극적으로 참여합니다(자세한 내용은 [CONTRIBUTING.rst](https://github.com/HypothesisWorks/hypothesis/blob/master/CONTRIBUTING.rst)를, 진행 과정의 예는 [이 예시들](https://github.com/HypothesisWorks/hypothesis/pulls?q=is%3Apr+is%3Amerged+mentored)을 참고하세요). 이는 “패치를 환영합니다”가 아니라 “패치를 작성하도록 돕겠습니다”라는 뜻입니다.

## 릴리스 정책

Hypothesis 릴리스는 [유의적 버전 관리](https://semver.org/)를 따릅니다.

가능한 한 하위 호환성을 유지하며, 더 새로운 대안으로 대체된 기능은 사용 중단 경고로 표시합니다. 이를 감지하려면 [`warnings`](../python/library/warnings.md#module-warnings "(in Python v3.15)") 모듈로 경고를 오류로 격상하면 됩니다.

사용자가 기능과 버그 수정을 최대한 빨리 받을 수 있도록 빠른 릴리스 주기를 사용합니다. Hypothesis 소스의 모든 변경은 master에 병합되는 즉시 자동으로 빌드되어 PyPI에 게시됩니다. [이 과정에 관한 글은 여기에서 볼 수 있습니다](https://hypothesis.works/articles/continuous-releases/).

## 프로젝트 로드맵

Hypothesis에는 장기 릴리스 계획이 없습니다. 버그 보고에는 들어오는 대로 대응하고, 새 기능은 누군가 작성과 유지 보수를 자원할 때 릴리스합니다.
