<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/upgrade/standalone/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 독립 실행형 Redis 인스턴스를 Redis 8로 업그레이드하기

Redis Open Source 또는 Redis Stack의 독립 실행형 인스턴스를 Redis 8로 업그레이드합니다

!!! note "참고"

    지원되는 업그레이드 경로는 다음과 같습니다.

    - Redis Open Source 7.x(모듈 포함 여부와 무관)에서 Redis Open Source의 Redis 8로
    - Redis Stack 7.2 또는 7.4에서 Redis Open Source의 Redis 8로

!!! note "참고"

    프로덕션 환경에서 Redis를 업그레이드하기 전에 통제된 환경에서 업그레이드를 연습하는 것이 필수적입니다.
    Docker는 이러한 용도로 사용하기에 훌륭한 도구입니다.

단일 노드 Redis 서버를 업그레이드하려면 다음 지침을 따르세요. 이 안내서는 [여기](https://redis.io/docs/latest/operate/oss_and_stack/install/archive/)에 나열된 지원되는 방법 중 하나로 Redis를 설치했다고 가정합니다.

### 현재 데이터 저장하기

업그레이드하기 전에 다음 명령을 사용하여 현재 데이터셋의 스냅샷을 만드세요.

```bash
redis-cli SAVE
```

이 명령은 Redis 데이터 디렉터리에 `RDB` 파일(예: `dump.rdb`)을 만들거나 업데이트합니다. AOF 영속성을 사용하는 경우 파일 이름은 `appendonly.aof.*`이며, 데이터 디렉터리 안의 `appendonlydir` 디렉터리에 기록됩니다. AOF 관련 디렉터리와 파일 이름은 기본값입니다. 기본값과 다르다면 `redis.conf` 파일에 정의된 이름을 사용하세요.

다음 명령을 사용하여 데이터 디렉터리의 위치를 확인하세요.

```bash
redis-cli CONFIG GET dir
```

계속하기 전에 이 파일들의 사본을 만드세요.

```bash
cp -r /path/to/redis-data-dir/ /path/to/backup/
```

### Redis 업그레이드하기

다음 단계에 따라 Redis를 업그레이드하세요.

1. 현재 버전의 Redis Open Source 또는 Redis Stack 서버를 중지합니다.
1. 사용 중인 [Redis 배포판](../install-stack/index.md)에 해당하는 설치 단계에 따라 Redis 8을 설치합니다.
1. Redis 8이 자동으로 시작되지 않았다면 시작합니다.

### 저장된 파일에서 복원하기(필요한 경우)

업그레이드 후 Redis가 제대로 시작되지 않거나 데이터가 누락된 경우 백업에서 복원하세요.

1. Redis 서버를 중지합니다.
2. 백업 파일을 다시 Redis 데이터 디렉터리로 복사합니다.

    ```bash
    cp -r /path/to/backup/ /path/to/redis-data-dir/
    ```

3. Redis를 다시 시작하고 데이터가 복원되었는지 확인합니다.

    ```bash
    redis-cli INFO persistence
    ```

### 업그레이드 확인하기

다음 명령을 사용하여 Redis 8을 실행하고 있는지 확인하세요.

```bash
redis-cli INFO server | grep redis_version
```

또한 데이터에 접근할 수 있고 클라이언트가 성공적으로 연결할 수 있는지도 확인해야 합니다.
