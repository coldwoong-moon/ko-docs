<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-stack/windows/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Windows에 Redis Stack 설치하기

Windows에 Redis Stack을 설치하는 방법

## Memurai를 사용하여 Windows에서 Redis 실행하기

이제 Windows 호환성을 위한 공식 Redis 파트너인 [Memurai](https://www.memurai.com/)를 통해 Windows에서 Redis가 네이티브로 지원됩니다.

## Docker를 사용하여 Windows에서 Redis 실행하기

Windows에 Redis Stack을 설치하려면 Docker가 설치되어 있어야 합니다. Docker가 실행 중이면 Windows PowerShell을 열고 [Docker에서 Redis Stack 실행하기](../../install-stack/docker.md)에 설명된 지침을 따르세요. 그런 다음 해당 주제에 설명된 대로 Docker를 사용하여 `redis-cli`로 연결합니다.

!!! note "WSL과 Ubuntu for Windows 사용에 대하여"

    WSL(Windows Subsystem for Linux)이나 Ubuntu for Windows를 사용하여 [Linux 지침](../../install-stack/apt.md)을 따르려고 하면 `System has not been booted with systemd as init system (PID 1). Can't operate.`라는 `systemd` 오류가 발생합니다. 걱정하지 마세요. Docker를 사용하면 됩니다.

    *`systemd`는 Linux 시스템을 위한 기본 구성 요소 모음입니다.* 기능에 대한 자세한 내용은 [System and Service Manager](https://systemd.io/)를 참고하세요. WSL에서 Linux 워크플로를 지원하지 않기 때문에 이 문제가 발생합니다. 하지만 [Systemd support is now available in WSL!](https://devblogs.microsoft.com/commandline/systemd-support-is-now-available-in-wsl/)에 나열된 지침을 테스트해 볼 수 있습니다. 결과가 어땠는지 알려 주세요.
