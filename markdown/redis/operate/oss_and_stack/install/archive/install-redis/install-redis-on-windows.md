<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-redis/install-redis-on-windows/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Windows에 Redis 설치하기

Windows 호환성을 위한 공식 Redis 파트너인 Memurai를 통해 Windows에서 Redis를 사용합니다.

## Memurai를 사용하여 Windows에서 Redis 실행하기

이제 Windows 호환성을 위한 공식 Redis 파트너인 [Memurai](https://www.memurai.com/)를 통해 Windows에서 Redis가 네이티브로 지원됩니다.

## WSL(Windows Subsystem for Linux)을 사용하여 Windows에서 Redis 실행하기

WSL을 사용하여 Windows에 Redis를 설치하려면 먼저 [WSL2](https://docs.microsoft.com/en-us/windows/wsl/install)(Windows Subsystem for Linux)를 활성화해야 합니다. WSL2를 사용하면 Windows에서 Linux 바이너리를 네이티브로 실행할 수 있습니다. 이 방법을 사용하려면 Windows 10 버전 2004 이상 또는 Windows 11을 실행해야 합니다.

### WSL2 설치 또는 활성화하기

Microsoft는 [WSL 설치에 대한 자세한 지침](https://docs.microsoft.com/en-us/windows/wsl/install)을 제공합니다. 이 지침을 따르고 기본으로 설치되는 Linux 배포판을 기억해 두세요. 이 안내서는 Ubuntu를 전제로 합니다.

### Redis 설치하기

Windows에서 Ubuntu를 실행하면 [Ubuntu/Debian에 설치하기](install-redis-on-linux.md#install-on-ubuntudebian)에 설명된 단계를 따라 공식 `packages.redis.io` APT 저장소에서 최신 안정 버전의 Redis를 설치할 수 있습니다. <code>apt</code> 인덱스에 저장소를 추가하고 업데이트한 다음 설치합니다.

```bash
curl -fsSL https://packages.redis.io/gpg | sudo gpg --dearmor -o /usr/share/keyrings/redis-archive-keyring.gpg

echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/redis.list

sudo apt-get update
sudo apt-get install redis
```

마지막으로 다음과 같이 Redis 서버를 시작합니다.

```bash
redis-server --daemonize yes
```

### Redis에 연결하기

Redis가 실행되면 `redis-cli`를 실행하여 테스트할 수 있습니다.

```bash
redis-cli
```

`ping` 명령으로 연결을 테스트합니다.

```bash
127.0.0.1:6379> ping
PONG
```

[Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)를 사용하여 Redis 서버가 실행 중인지 테스트할 수도 있습니다.

## 다음 단계

실행 중인 Redis 인스턴스가 있으면 다음을 해 볼 수 있습니다.

- [Redis CLI 튜토리얼](https://redis.io/docs/latest/develop/tools/cli/) 따라 하기
- [Redis 클라이언트](../../../../../develop/clients/index.md) 중 하나를 사용하여 연결하기
- 프로덕션 용도로 [Redis를 "제대로" 설치하기](index.md#install-redis-properly)
