<!-- 원문: https://docs.docker.com/engine/logging/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 로그 보기

`docker logs` 명령은 실행 중인 컨테이너가 기록한 정보를 보여 줍니다. `docker service logs` 명령은 서비스에 참여하는 모든 컨테이너가 기록한 정보를 보여 줍니다. 기록되는 정보와 로그의 형식은 거의 전적으로 컨테이너의 엔드포인트 명령에 따라 결정됩니다.

기본적으로 `docker logs`나 `docker service logs`는 터미널에서 명령을 대화형으로 실행했을 때 표시되는 것과 똑같이 명령의 출력을 보여 줍니다. Unix와 Linux 명령은 실행될 때 일반적으로 `STDIN`, `STDOUT`, `STDERR`라는 세 개의 I/O 스트림을 엽니다. `STDIN`은 명령의 입력 스트림으로, 키보드 입력이나 다른 명령의 입력을 포함할 수 있습니다. `STDOUT`은 보통 명령의 정상 출력이고, `STDERR`는 일반적으로 오류 메시지를 출력하는 데 사용됩니다. 기본적으로 `docker logs`는 명령의 `STDOUT`과 `STDERR`를 보여 줍니다. I/O와 Linux에 대해 더 읽어 보려면 [I/O 리디렉션에 대한 Linux Documentation Project 문서](https://tldp.org/LDP/abs/html/io-redirection.html)를 참고하세요.

어떤 경우에는 추가 조치를 하지 않으면 `docker logs`가 유용한 정보를 보여 주지 않을 수 있습니다.

- 파일, 외부 호스트, 데이터베이스, 다른 로깅 백엔드로 로그를 보내는 [로깅 드라이버](configure.md)를 사용하고 ["이중 로깅"](dual-logging.md)을 비활성화했다면 `docker logs`가 유용한 정보를 보여 주지 않을 수 있습니다.
- 이미지가 웹 서버나 데이터베이스 같은 비대화형 프로세스를 실행하면, 그 애플리케이션은 출력을 `STDOUT`과 `STDERR` 대신 로그 파일로 보낼 수 있습니다.

첫 번째 경우 로그는 다른 방식으로 처리되므로 `docker logs`를 사용하지 않기로 할 수 있습니다. 두 번째 경우 공식 `nginx` 이미지가 한 가지 해결 방법을 보여 주고, 공식 Apache `httpd` 이미지가 다른 방법을 보여 줍니다.

공식 `nginx` 이미지는 `/var/log/nginx/access.log`에서 `/dev/stdout`으로 심볼릭 링크를 만들고 `/var/log/nginx/error.log`에서 `/dev/stderr`로 또 다른 심볼릭 링크를 만들어, 로그 파일을 덮어쓰고 로그가 대신 해당 특수 장치로 전송되게 합니다. [Dockerfile](https://github.com/nginxinc/docker-nginx/blob/8921999083def7ba43a06fabd5f80e4406651353/mainline/jessie/Dockerfile#L21-L23)을 참고하세요.

공식 `httpd` 드라이버는 정상 출력을 `/proc/self/fd/1`(즉 `STDOUT`)에, 오류를 `/proc/self/fd/2`(즉 `STDERR`)에 직접 쓰도록 `httpd` 애플리케이션의 구성을 변경합니다. [Dockerfile](https://github.com/docker-library/httpd/blob/b13054c7de5c74bbaa6d595dbe38969e6d4f860c/2.2/Dockerfile#L72-L75)을 참고하세요.

## 다음 단계

- [로깅 드라이버](configure.md)를 구성하세요.
- [Dockerfile](../../reference/dockerfile.md)을 작성하세요.
