<!-- 원문: https://git-scm.com/docs/git-instaweb | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-instaweb(1)

## 이름

git-instaweb - gitweb에서 작업 저장소를 즉시 탐색하기

## 개요

```text
git instaweb [--local] [--httpd=<httpd>] [--port=<port>]
               [--browser=<browser>]
git instaweb [--start] [--stop] [--restart]
```

## 설명

로컬 저장소를 탐색하기 위해 `gitweb`과 웹 서버를 설정하는 간단한 스크립트입니다.

## 옵션

`-l`
`--local`

:   웹 서버를 로컬 IP(127.0.0.1)에만 바인딩합니다.

`-d`
`--httpd`

:   실행될 HTTP 데몬 명령줄입니다. 명령줄 옵션을 여기에 지정할 수 있으며, 구성 파일은 명령줄의 끝에 추가됩니다. 현재 apache2, lighttpd, mongoose, plackup, python, webrick이 지원됩니다. (기본값: lighttpd)

`-m`
`--module-path`

:   모듈 경로입니다(httpd가 Apache인 경우에만 필요). (기본값: /usr/lib/apache2/modules)

`-p`
`--port`

:   httpd를 바인딩할 포트 번호입니다. (기본값: 1234)

`-b`
`--browser`

:   gitweb 페이지를 보는 데 사용할 웹 브라우저입니다. gitweb 인스턴스의 URL과 함께 *git web--browse* 도우미 스크립트에 전달됩니다. 자세한 내용은 [git-web--browse(1)](git-web--browse.md)를 참고하세요. 스크립트가 실패하면 URL이 표준 출력에 출력됩니다.

start
`--start`

:   httpd 인스턴스를 시작하고 종료합니다. 새 인스턴스를 생성하는 데 필요한 대로 구성 파일을 다시 생성합니다.

stop
`--stop`

:   httpd 인스턴스를 중지하고 종료합니다. 새 인스턴스를 생성하기 위한 구성 파일을 생성하지 않으며, 브라우저를 닫지도 않습니다.

restart
`--restart`

:   httpd 인스턴스를 다시 시작하고 종료합니다. 새 인스턴스를 생성하는 데 필요한 대로 구성 파일을 다시 생성합니다.

## 구성

.git/config에 구성을 지정할 수 있습니다.

```text
[instaweb]
        local = true
        httpd = apache2 -f
        port = 4321
        browser = konqueror
        modulePath = /usr/lib/apache2/modules
```

구성 변수 `instaweb.browser`가 설정되지 않은 경우 `web.browser`가 정의되어 있으면 대신 사용됩니다. 자세한 내용은 [git-web--browse(1)](git-web--browse.md)를 참고하세요.

## 함께 보기

[gitweb(1)](gitweb.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
