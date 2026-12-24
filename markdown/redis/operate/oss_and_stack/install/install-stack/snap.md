<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/snap/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Linux에 Redis Open Source 설치하기

Snap을 사용하여 Redis Open Source를 설치하는 방법

## Snap을 사용하여 Ubuntu Linux에 Redis Open Source 설치하기

!!! note "참고"

    전체 Redis Open Source 배포판이 아니라 Redis CLI(`redis-cli`)만 필요하다면 [redis-cli 설치](install-redis-cli.md)를 참고하세요.

snap으로 Redis를 설치하려면 다음 명령을 실행하세요.

```bash
sudo apt update
sudo apt install redis-tools # this will install `redis-cli`
sudo snap install redis
```

Redis는 설치 후 자동으로 시작되며 부팅할 때도 시작됩니다.

## Redis에 연결하기

Redis가 실행 중이면 `redis-cli`를 실행하여 테스트할 수 있습니다.

```bash
redis-cli
```

`ping` 명령으로 연결을 테스트하세요.

```bash
127.0.0.1:6379> PING
PONG
```
