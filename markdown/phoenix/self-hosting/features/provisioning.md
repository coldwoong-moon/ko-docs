<!-- 원문: https://arize.com/docs/phoenix/self-hosting/features/provisioning | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로비저닝

배포 시점에 Phoenix를 프로비저닝하는 방법

다음 방법으로 Phoenix가 데이터를 즉시 받도록 설정할 수 있습니다.

### 관리자 접근

Phoenix는 `PHOENIX_ADMIN_SECRET` 환경 변수를 지원하며, 이를 사용하면 Phoenix 인스턴스로 데이터를 보내기 위한 프로그래밍 방식의 접근이 즉시 활성화됩니다. 이 비밀은 첫 번째 시스템 사용자로 인증하는 베어러 토큰으로 동작하며, 안전한 자동화와 프로비저닝 워크플로에서 API 키 대신 사용할 수 있습니다.

* 배포 시점에 `PHOENIX_ADMIN_SECRET` 환경 변수를 설정합니다.

* 값은 최소 32자 이상이고 숫자와 소문자를 각각 하나 이상 포함해야 하며, `PHOENIX_SECRET`과 달라야 합니다.

* 설정하면 이 비밀을 `Authorization` 헤더의 베어러 토큰으로 사용해 API 요청을 인증하고 Phoenix로 데이터를 즉시 보낼 수 있습니다.

### 초기 관리자 사용자 프로비저닝

Phoenix에서는 `PHOENIX_ADMINS` 환경 변수를 사용해 배포 시점에 첫 관리자 사용자들을 프로비저닝할 수 있습니다. 셀프 호스팅 환경이나 자동화된 환경에서 접근 권한을 처음 구성할 때 유용합니다.

* `PHOENIX_ADMINS` 환경 변수를 세미콜론으로 구분된 `username=email` 쌍의 목록으로 설정합니다.

* 시작할 때 Phoenix는 각 쌍에 대해 관리자 사용자가 아직 없으면 만듭니다.

* 이 사용자들의 비밀번호는 무작위로 생성되며 사용자가 재설정해야 합니다.

* 사용자 이름이나 이메일이 이미 있으면 사용자 레코드를 수정하지 않습니다.

```javascript
PHOENIX_ADMINS="username1=email1@example.com;username2=email2@example.com"
```
