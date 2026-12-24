<!-- 원문: https://prometheus.io/docs/guides/basic-auth/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기본 인증으로 Prometheus API와 UI 엔드포인트 보호하기

Prometheus는 Prometheus [표현식 브라우저](../visualization/browser.md)와 [HTTP API](../prometheus/querying/api.md) 연결에 대한 [기본 인증](https://en.wikipedia.org/wiki/Basic_access_authentication)("basic auth"라고도 함)을 지원합니다.

!!! note

    이 튜토리얼은 Prometheus 인스턴스*로* 들어오는 기본 인증 연결을 다룹니다. Prometheus 인스턴스*에서* [스크레이프 타깃](../prometheus/configuration/configuration.md#scrape_config)으로 나가는 연결에 대해서도 기본 인증이 지원됩니다.

## 비밀번호 해싱

Prometheus 인스턴스에 접근하는 모든 사용자에게 사용자 이름과 비밀번호를 요구하고 싶다고 해 보겠습니다. 이 예제에서는 사용자 이름으로 `admin`을 사용하고 비밀번호는 원하는 것으로 선택합니다.

먼저 비밀번호의 [bcrypt](https://en.wikipedia.org/wiki/Bcrypt) 해시를 생성합니다.
해시된 비밀번호를 생성하기 위해 python3-bcrypt를 사용합니다.

데비안 계열 배포판을 실행 중이라고 가정하고 `apt install python3-bcrypt`를 실행해 설치합니다. 해시된 비밀번호를 생성하는 다른 방법도 있으며, 테스트용으로는 [웹의 bcrypt 생성기](https://bcrypt-generator.com/)를 사용할 수도 있습니다.

다음은 python3-bcrypt를 사용해 비밀번호를 묻고 해싱하는 python 스크립트입니다.

```python
import getpass
import bcrypt

password = getpass.getpass("password: ")
hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
print(hashed_password.decode())
```

이 스크립트를 `gen-pass.py`로 저장하고 실행합니다.

```shell
$ python3 gen-pass.py
```

그러면 비밀번호를 묻는 메시지가 표시됩니다.

```
password:
$2b$12$hNf2lSsxfm0.i4a.1kVpSOVyBCfIB51VRjgBUyv6kdnyTlgWj81Ay
```

이 예제에서는 비밀번호로 "test"를 사용했습니다.

이 비밀번호를 어딘가에 저장해 두세요. 다음 단계에서 사용합니다!

## web.yml 만들기

다음 내용으로 web.yml 파일([문서](../prometheus/configuration/https.md))을 만듭니다.

```yaml
basic_auth_users:
    admin: $2b$12$hNf2lSsxfm0.i4a.1kVpSOVyBCfIB51VRjgBUyv6kdnyTlgWj81Ay
```

`promtool check web-config web.yml`로 이 파일의 유효성을 검사할 수 있습니다.

```shell
$ promtool check web-config web.yml
web.yml SUCCESS
```

파일에 여러 사용자를 추가할 수 있습니다.

기본 인증은 localhost에서 온 요청을 포함해 Prometheus 서버의 모든 HTTP 엔드포인트에 적용된다는 점에 유의하세요. 웹 설정은 특정 엔드포인트나 소스 주소에 대해 인증을 비활성화하는 방법을 제공하지 않습니다.

## Prometheus 시작하기

다음과 같이 웹 설정 파일로 prometheus를 시작할 수 있습니다.

```shell
$ prometheus --web.config.file=web.yml
```

## 테스트

cURL을 사용해 설정한 환경과 상호작용할 수 있습니다. 다음 요청을 시도해 보세요.

```bash
curl --head http://localhost:9090/graph
```

유효한 사용자 이름과 비밀번호를 제공하지 않았으므로 `401 Unauthorized` 응답이 반환됩니다.

기본 인증을 사용해 Prometheus 엔드포인트(예: `/metrics` 엔드포인트)에 성공적으로 접근하려면, `-u` 플래그로 올바른 사용자 이름을 제공하고 메시지가 표시되면 비밀번호를 입력합니다.

```bash
curl -u admin http://localhost:9090/metrics
Enter host password for user 'admin':
```

그러면 다음과 비슷한 Prometheus 메트릭 출력이 반환됩니다.

```
# HELP go_gc_duration_seconds A summary of the GC invocation durations.
# TYPE go_gc_duration_seconds summary
go_gc_duration_seconds{quantile="0"} 0.0001343
go_gc_duration_seconds{quantile="0.25"} 0.0002032
go_gc_duration_seconds{quantile="0.5"} 0.0004485
...
```

## 요약

이 가이드에서는 사용자 이름과 해시된 비밀번호를 `web.yml` 파일에 저장하고, 그 파일의 자격 증명으로 Prometheus의 HTTP 엔드포인트에 접근하는 사용자를 인증하는 데 필요한 매개변수로 prometheus를 시작했습니다.
