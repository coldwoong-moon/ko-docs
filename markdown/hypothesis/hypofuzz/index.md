<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/index.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# HypoFuzz

HypoFuzz는 Hypothesis 테스트를 위한 퍼징 백엔드이자 대시보드입니다. 버그를 더 빨리 찾고, 테스트의 효과를 더 깊이 이해하게 해 주며, CPU 시간을 더 효율적으로 사용합니다. 이 모든 것을 기존 Hypothesis 테스트 스위트로 할 수 있습니다.

HypoFuzz는 Hypothesis의 일부이며, 의존성은 `fuzz` 추가 기능으로 설치됩니다. `pip install "hypothesis[fuzz]"`를 실행하세요.

[빠른 시작](quickstart.md)부터 읽을 것을 권장합니다. [hypothesis fuzz](../reference/integrations.md#hypothesis-cli-fuzz) 명령의 레퍼런스와 [호환성](../compatibility.md#hypofuzz-compatibility)에 관한 설명도 참고하세요.

- [빠른 시작](quickstart.md)
- [HypoFuzz 운영하기](operating.md)
- [테스트 수집](collection.md)
- [HypoFuzz 데이터베이스](database.md)
- [사용자 정의 커버리지 이벤트](behavior.md)
- [기능](features.md)
- [관련 연구](literature.md)
- [Changelog](https://hypothesis.readthedocs.io/en/latest/hypofuzz/changelog.html)
