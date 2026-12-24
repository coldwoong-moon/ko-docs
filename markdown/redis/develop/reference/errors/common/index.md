<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/common/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 일반적인 Redis 오류

가장 접하기 쉬운 Redis 오류와 각각의 예제 및 해결 방법

이 페이지들은 가장 접하기 쉬운 Redis 오류를 설명합니다. 각 페이지에서는 오류의 의미, 예제, 해결 방법을 보여 줍니다. 여기에 없는 오류를 찾으려면 [모든 오류 메시지 목록](../all/index.md)을 참고하세요.

## 명령 오류

- [`ERR unknown command`](err-unknown-command.md): 서버가 명령 이름을 인식하지 못합니다.
- [`ERR wrong number of arguments`](err-wrong-number-of-arguments.md): 명령의 인수가 너무 많거나 너무 적습니다.
- [`ERR syntax error`](err-syntax-error.md): 명령의 옵션 철자가 틀렸거나, 잘못된 위치에 있거나, 함께 사용할 수 없습니다.
- [`ERR value is not an integer or out of range`](err-not-an-integer.md): 명령에 정수가 필요하지만 저장된 값이나 인수가 정수가 아닙니다.
- [`WRONGTYPE`](wrongtype.md): 다른 데이터 타입을 담고 있는 키에 명령을 사용했습니다.
- [`EXECABORT`](execabort.md): 명령 중 하나에 오류가 있어 트랜잭션이 폐기되었습니다.
- [`NOSCRIPT`](noscript.md): `EVALSHA`가 서버의 스크립트 캐시에 없는 스크립트를 요청했습니다.
- [`BUSYKEY`](busykey.md): `RESTORE`가 이미 존재하는 키를 만들려고 했습니다.

## 클러스터 오류

- [`MOVED`](moved.md): 키가 다른 클러스터 노드가 제공하는 해시 슬롯에 속합니다.
- [`ASK`](ask.md): 키의 해시 슬롯이 다른 클러스터 노드로 이동하는 중이며, 키가 이미 그곳에 있을 수 있습니다.
- [`CROSSSLOT`](crossslot.md): 명령이 서로 다른 해시 슬롯에 속하는 키를 사용했습니다.
- [`TRYAGAIN`](tryagain.md): 클러스터 노드 간에 해시 슬롯이 마이그레이션되는 동안 명령이 여러 키에 접근했습니다.
- [`CLUSTERDOWN`](clusterdown.md): 해시 슬롯에 동작하는 노드가 없어 클러스터가 명령을 처리할 수 없습니다.

## 메모리와 영속성 오류

- [`OOM`](oom.md): Redis가 메모리 한도에 도달했으며 새로운 데이터를 위한 공간을 만들 수 없습니다.
- [`MISCONF`](misconf.md): Redis가 데이터를 디스크에 저장할 수 없어 쓰기 수락을 중단했습니다.

## 연결과 보안 오류

- [`ERR max number of clients reached`](err-max-clients.md): 서버에 이미 한도가 허용하는 만큼의 연결이 있습니다.
- [`NOAUTH`](noauth.md): 서버에 비밀번호가 필요하지만 연결이 인증되지 않았습니다.
- [`WRONGPASS`](wrongpass.md): 사용자 이름이나 비밀번호가 틀렸거나 사용자가 비활성화되어 있습니다.
- [`NOPERM`](noperm.md): 사용자가 인증되었지만 명령을 실행하거나 키를 사용하는 것이 허용되지 않습니다.
- [`DENIED`](denied.md): 서버에 비밀번호가 없어 보호 모드가 다른 컴퓨터의 연결을 거부했습니다.

## 복제와 서버 상태 오류

- [`READONLY`](readonly.md): 데이터를 변경하는 명령이 읽기 전용 복제본에 전송되었습니다.
- [`MASTERDOWN`](masterdown.md): 복제본이 프라이머리와의 링크를 잃었으며, 오래되었을 수 있는 데이터를 제공하지 않도록 설정되어 있습니다.
- [`NOREPLICAS`](noreplicas.md): 프라이머리는 충분한 복제본이 연결되어 있을 때만 쓰기를 수락하는데, 복제본이 충분하지 않습니다.
- [`LOADING`](loading.md): Redis가 아직 데이터를 메모리에 로드하는 중이어서 명령을 처리할 수 없습니다.
- [`BUSY`](busy.md): Lua 스크립트나 함수가 너무 오래 실행되었으며, 끝날 때까지 Redis가 차단됩니다.

## 스트림 오류

- [`NOGROUP`](nogroup.md): 스트림 명령이 존재하지 않는 소비자 그룹이나 스트림을 지정했습니다.
- [`BUSYGROUP`](busygroup.md): `XGROUP CREATE`가 이미 존재하는 소비자 그룹을 만들려고 했습니다.
