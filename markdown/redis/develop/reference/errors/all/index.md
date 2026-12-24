<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/all/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 모든 Redis 오류 메시지

Redis 8.10과 내장 기능이 반환할 수 있는 모든 오류 메시지와 이를 반환하는 명령

이 섹션에서는 Redis Open Source 8.10이 클라이언트에 반환할 수 있는 모든 오류 메시지를 나열합니다. Redis 서버와 함께 제공되는 기능인 벡터 세트, Redis Search, JSON, 확률적 데이터 타입, 시계열을 다룹니다.

목록은 Redis 8.10.3, Redis Search 8.10.1, JSON 8.10.0, 확률적 데이터 타입 8.10.1, 시계열 8.10.1의 소스 코드에서 만들었습니다. 메시지는 버전마다 다를 수 있으므로, 더 오래되거나 더 새로운 서버는 오류를 다르게 표현할 수 있습니다.

목록을 읽는 방법은 다음과 같습니다.

- `<key>`처럼 꺾쇠괄호 안의 단어는 키 이름이나 숫자처럼 메시지에서 변하는 부분을 나타냅니다. 일부 메시지에는 `AUTH <password>`처럼 텍스트의 일부로 꺾쇠괄호가 포함되기도 합니다.
- **Explanation**은 오류의 원인과 해야 할 일을 알려 줍니다.
- **Returned by**는 메시지를 반환할 수 있는 명령을 나열합니다. **Several commands**는 많은 명령이 메시지를 공유한다는 의미입니다. 예를 들어 인수를 같은 방식으로 확인하기 때문입니다.
- 오류에 자체 페이지가 있으면 설명 뒤에 **How to fix it** 링크가 나옵니다.

`DEBUG`와 `REPLCONF`처럼 내부 명령이나 디버깅 명령만 반환하는 오류는 나열하지 않습니다. `CLUSTER SYNCSLOTS`는 예외입니다. 클러스터 노드는 해시 슬롯을 이동하는 동안 서로 이 명령을 보내지만, 이 명령의 오류는 나열되어 있습니다. 일부 Redis Search 오류 코드는 소스 코드에 존재하지만 Redis 8.10은 절대 보내지 않습니다. [Redis Search 오류 목록](https://redis.io/docs/latest/develop/reference/errors/all/search/)에서는 메시지 목록 없이 이를 설명합니다.

메시지를 빠르게 찾으려면 [오류 조회](../index.md)에 붙여 넣으세요.
