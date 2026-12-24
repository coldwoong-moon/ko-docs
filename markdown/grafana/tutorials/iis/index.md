<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/iis/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# URL Rewrite가 있는 IIS를 리버스 프록시로 사용하기

IIS에서 Grafana를 웹사이트 아래의 하위 경로/하위 폴더로 두려면 IIS용 Application Request Routing(ARR) 및 URL Rewrite 모듈을 사용하여 이를 지원할 수 있습니다.

예:

- 상위 사이트: http://yourdomain.com:8080
- Grafana: http://localhost:3000

하위 경로로서의 Grafana: http://yourdomain.com:8080/grafana

기타 예:

- 애플리케이션이 로컬 서버에서만 제공되는 경우 상위 사이트는 http://localhost:8080 처럼 보일 수도 있습니다.
- 도메인이 포트 443에서 https로 제공되어 일반적으로 사이트 주소에 포트를 입력하지 않는 경우 아래 설정 단계에서 상위 사이트의 포트를 지정할 필요가 없습니다.

## 설정

IIS용 URL Rewrite 모듈을 설치합니다.

- IIS용 URL Rewrite 모듈을 다운로드하여 설치합니다: https://www.iis.net/downloads/microsoft/url-rewrite

프록시 전달을 위해 IIS용 Application Request Routing(ARR) 모듈도 필요합니다.

- IIS용 ARR 모듈을 다운로드하여 설치합니다: https://www.iis.net/downloads/microsoft/application-request-routing

## Grafana 설정

Grafana 설정은 Grafana 설치의 `conf` 하위 디렉터리에 `custom.ini`라는 파일을 만들거나 기존 파일을 편집하여 지정할 수 있습니다. 자세한 내용은 [설치 지침](../../setup-grafana/installation/windows/index.md#configure)을 참고하세요.

위의 예를 사용하면, 하위 경로가 `grafana`이고(필요한 값으로 설정할 수 있음) 상위 사이트가 `yourdomain.com:8080`인 경우 `custom.ini` 설정 파일에 다음을 추가합니다.

```bash
[server]
domain = yourdomain.com:8080
root_url = %(protocol)s://%(domain)s/grafana/
```

설정 파일을 변경한 뒤 Grafana 서버를 재시작합니다.

Grafana를 제공하도록 설정된 주소: http://yourdomain.com:8080/grafana

---

도메인에 이미 하위 경로가 있는 경우 다음과 같이 설정합니다.

- 상위 사이트 주소: http://yourdomain.com/existingsubpath

```bash
[server]
domain = yourdomain.com/existingsubpath
root_url = %(protocol)s://%(domain)s/grafana/
```

설정 파일을 변경한 뒤 Grafana 서버를 재시작합니다.

Grafana를 제공하도록 설정된 주소: http://yourdomain.com/existingsubpath/grafana

## IIS 설정

### 1단계: 정방향 프록시

1. IIS 관리자를 열고 서버를 클릭합니다.
2. 서버의 관리 콘솔에서 Application Request Routing 옵션을 두 번 클릭합니다.
3. 오른쪽 창에서 `Server Proxy Settings` 작업을 클릭합니다.
4. `Enable proxy` 체크박스를 선택하여 활성화합니다.
5. `Apply`를 클릭하고 URL Rewriting 설정을 진행합니다.

**참고:** 정방향 프록시를 활성화하지 않고 URL Rewrite 규칙만 적용하면 404 Not Found가 발생할 가능성이 높습니다.

### 2단계: URL Rewriting

1. IIS 관리자에서 grafana가 실행될 웹사이트를 클릭합니다. 예를 들어 http://yourdomain.com 도메인에 바인딩된 웹사이트를 선택합니다.
2. 이 웹사이트의 관리 콘솔에서 URL Rewrite 옵션을 두 번 클릭합니다.

[그림: IIS_admin_console.png](https://grafana.com/static/img/docs/tutorials/IIS_admin_console.png)

3. `Add Rule(s)...` 작업을 클릭합니다.
4. 인바운드 규칙에 Blank Rule 템플릿을 선택합니다.

[그림: IIS_add_inbound_rule.png](https://grafana.com/static/img/docs/tutorials/IIS_add_inbound_rule.png)

5. 다음 설정으로 웹사이트의 인바운드 규칙을 만듭니다.

- 패턴: `grafana(/)?(.*)`(사용할 하위 경로를 사용자 지정한 경우 `grafana` 대신 그 경로를 사용)
- `Ignore case` 체크박스를 선택합니다.
- 재작성 URL을 `http://localhost:3000/{R:2}`로 설정합니다.
- `Append query string` 체크박스를 선택합니다.
- `Stop processing of subsequent rules` 체크박스를 선택합니다.

[그림: IIS_url_rewrite.png](https://grafana.com/static/img/docs/tutorials/IIS_url_rewrite.png)

6. Grafana 버전이 8.3.5보다 높으면 호스트 헤더를 보존하도록 리버스 프록시도 설정해야 합니다.

- cmd 프롬프트에서 다음을 실행하여 IIS 설정 파일을 설정하면 됩니다.
    `%windir%\system32\inetsrv\appcmd.exe set config -section:system.webServer/proxy -preserveHostHeader:true /commit:apphost`
- 자세한 정보: https://github.com/grafana/grafana/issues/45261

마지막으로 `http://yourdomain.com:8080/grafana`로 이동하면 Grafana 로그인 페이지가 나타나야 합니다.

## 문제 해결

### 404 오류

Grafana URL(`http://yourdomain.com:8080/grafana`)로 이동할 때 `HTTP Error 404.0 - Not Found` 오류가 반환되면 다음 중 하나가 원인입니다.

- 인바운드 규칙의 패턴이 잘못되었습니다. 규칙을 편집하고 `Test pattern...` 버튼을 클릭한 다음 URL에서 `http://yourdomain.com:8080/` 뒤의 부분을 테스트하여 일치하는지 확인합니다. `grafana/login`의 경우 테스트는 다음 3개의 캡처 그룹을 반환해야 합니다. {R:0}: `grafana` {R:1}: `/` 그리고 {R:2}: `login`.
- Grafana 설정 파일의 `root_url` 설정이 하위 경로가 있는 상위 URL과 일치하지 않습니다.

### Grafana 웹사이트에 이미지나 css 없이 텍스트만 표시됨

[그림: IIS_proxy_error.png](https://grafana.com/static/img/docs/tutorials/IIS_proxy_error.png)

1. Grafana 설정 파일의 `root_url` 설정이 하위 경로가 있는 상위 URL과 일치하지 않습니다. 실수로 root_url이 주석 처리된 경우 이런 일이 발생할 수 있습니다(`;`는 .ini 파일에서 줄을 주석 처리하는 데 사용됨).

    `; root_url = %(protocol)s://%(domain)s/grafana/`

2. 또는 `root_url` 설정의 하위 경로가 IIS 인바운드 규칙의 패턴에 사용된 하위 경로와 일치하지 않습니다.

    `root_url = %(protocol)s://%(domain)s/grafana/`

    인바운드 규칙의 패턴: `wrongsubpath(/)?(.*)`

3. 또는 인바운드 규칙의 재작성 URL이 잘못되었습니다.

    재작성 URL에는 하위 경로가 포함되지 않아야 합니다.

    재작성 URL에는 패턴 일치에서 하위 경로 뒤의 URL 부분을 반환하는 캡처 그룹이 포함되어야 합니다. 위에서 사용한 패턴은 세 개의 캡처 그룹을 반환하며 세 번째 그룹 {R:2}는 URL에서 `http://yourdomain.com:8080/grafana/` 뒤의 부분을 반환합니다.

### 'Error updating options: origin not allowed' 오류가 표시됨

- cmd 프롬프트에서 다음을 실행하여 IIS 설정을 편집함으로써 호스트 헤더를 보존하도록 IIS를 설정하는 위의 6단계를 수행했는지 확인하세요.
    `%windir%\system32\inetsrv\appcmd.exe set config -section:system.webServer/proxy -preserveHostHeader:true /commit:apphost`
