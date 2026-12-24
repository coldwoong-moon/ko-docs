<!-- 원문: https://docs.docker.com/engine/security/antivirus/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 바이러스 백신 소프트웨어와 Docker

바이러스 백신 소프트웨어가 Docker가 사용하는 파일을 스캔하면 이 파일들이 잠겨 Docker 명령이 멈출 수 있습니다.

이런 문제를 줄이는 한 가지 방법은 Docker 데이터 디렉터리(Linux에서는 `/var/lib/docker`, Windows Server에서는 `%ProgramData%\docker`, Mac에서는 `$HOME/Library/Containers/com.docker.docker/`)를 바이러스 백신의 제외 목록에 추가하는 것입니다. 하지만 그러면 Docker 이미지, 컨테이너의 쓰기 가능 레이어, 볼륨에 있는 바이러스나 악성 코드가 감지되지 않는다는 단점이 있습니다. Docker의 데이터 디렉터리를 백그라운드 바이러스 스캔에서 제외하기로 했다면, Docker를 중지하고 데이터 디렉터리를 스캔한 뒤 Docker를 다시 시작하는 반복 작업을 예약하는 것이 좋을 수 있습니다.
