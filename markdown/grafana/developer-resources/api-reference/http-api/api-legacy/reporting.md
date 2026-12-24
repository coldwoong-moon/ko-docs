<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/reporting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 보고서 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

이 API를 사용하면 [보고서](../../../../visualizations/dashboards/create-reports/index.md) 기능과 프로그래밍 방식으로 상호작용할 수 있습니다.

> 보고서 API는 아직 안정화되지 않았습니다. 여전히 활발하게 개발 중이며 사전 통지 없이 변경될 수 있습니다.

> 보고서는 Grafana Enterprise에서만 사용할 수 있습니다. [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에 대해 더 읽어 보세요.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 모든 보고서 나열하기

`GET /api/reports`

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------ | --------------------------- |
| reports:read | reports:\*<br>reports:id:\* |

### 요청 예제

```http
GET /api/reports HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 1840

[
	{
		"id": 2,
		"userId": 1,
		"orgId": 1,
		"name": "Report 2",
		"recipients": "example-report@grafana.com",
		"replyTo": "",
		"message": "Hi, \nPlease find attached a PDF status report. If you have any questions, feel free to contact me!\nBest,",
		"schedule": {
			"startDate": "2022-10-02T00:00:00+02:00",
			"endDate": null,
			"frequency": "once",
			"intervalFrequency": "",
			"intervalAmount": 0,
			"workdaysOnly": false,
			"dayOfMonth": "2",
			"timeZone": "Europe/Warsaw"
		},
		"options": {
			"orientation": "landscape",
			"layout": "grid",
		},
		"enableDashboardUrl": true,
		"state": "scheduled",
		"dashboards": [
			{
				"dashboard": {
					"id": 463,
					"uid": "7MeksYbmk",
					"name": "Alerting with TestData"
				},
				"reportVariables": {
					"namefilter": "TestData"
				}
			}
		],
		"formats": [
			"pdf",
			"csv"
		],
		"created": "2022-09-19T11:44:42+02:00",
		"updated": "2022-09-19T11:44:42+02:00"
	}
]
```

### 상태 코드

- **200** – 성공
- **401** - 인증에 실패했습니다. [인증](../authentication.md)을 참고하세요.
- **500** – 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 조회하기

`GET /api/reports/:id`

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------ | ---------------------------------------------------------- |
| reports:read | reports:\*<br>reports:id:\*<br>reports:id:1(단일 보고서) |

### 요청 예제

```http
GET /api/reports/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 940

{
	"id": 2,
	"userId": 1,
	"orgId": 1,
	"name": "Report 2",
	"recipients": "example-report@grafana.com",
	"replyTo": "",
	"message": "Hi, \nPlease find attached a PDF status report. If you have any questions, feel free to contact me!\nBest,",
	"schedule": {
		"startDate": "2022-10-02T00:00:00+02:00",
		"endDate": null,
		"frequency": "once",
		"intervalFrequency": "",
		"intervalAmount": 0,
		"workdaysOnly": false,
		"dayOfMonth": "2",
		"timeZone": "Europe/Warsaw"
	},
	"options": {
		"orientation": "landscape",
		"layout": "grid",
	},
	"enableDashboardUrl": true,
	"state": "scheduled",
	"dashboards": [
		{
			"dashboard": {
				"id": 463,
				"uid": "7MeksYbmk",
				"name": "Alerting with TestData"
			},
			"timeRange": {
				"from": "",
				"to": ""
			},
			"reportVariables": {
				"namefilter": "TestData"
			}
		}
	],
	"formats": [
		"pdf",
		"csv"
	],
	"created": "2022-09-12T11:44:42+02:00",
	"updated": "2022-09-12T11:44:42+02:00"
}
```

### 상태 코드

- **200** – 성공
- **400** – 잘못된 요청(유효하지 않은 보고서 ID).
- **401** - 인증에 실패했습니다. [인증](../authentication.md)을 참고하세요.
- **403** – 금지됨(보고서 또는 보고서에 사용된 대시보드에 대한 접근이 거부됨).
- **404** – 찾을 수 없음(해당 보고서가 존재하지 않음).
- **500** – 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 생성하기

`POST /api/reports`

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | ----- |
| reports:create | 해당 없음 |

### 요청 예제

```http
POST /api/reports HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
	"name": "Report 4",
	"recipients": "texample-report@grafana.com",
	"replyTo": "",
	"message": "Hello, please, find the report attached",
	"schedule": {
		"startDate": "2022-10-02T10:00:00+02:00",
		"endDate": "2022-11-02T20:00:00+02:00",
		"frequency": "daily",
		"intervalFrequency": "",
		"intervalAmount": 0,
		"workdaysOnly": true,
		"timeZone": "Europe/Warsaw"
	},
	"options": {
		"orientation": "landscape",
		"layout": "grid"
	},
	"enableDashboardUrl": true,
	"dashboards": [
		{
			"dashboard": {
				"uid": "7MeksYbmk",
			},
			"timeRange": {
				"from": "2022-08-08T15:00:00+02:00",
				"to": "2022-09-02T17:00:00+02:00"
			},
			"reportVariables": {
				"variable1": "Value1"
			}
		}
	],
	"formats": [
		"pdf",
		"csv"
	]
}
```

#### Config JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 설명 |
| ------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| name | string | 이메일 제목으로 사용되는 보고서의 이름입니다. |
| recipients | string | 보고서를 보낼 이메일의 쉼표로 구분된 목록입니다. |
| replyTo | string | 보고서 이메일의 회신(reply-to) 필드에 사용되는 이메일의 쉼표로 구분된 목록입니다. |
| message | string | 보고서 이메일의 본문에 사용되는 텍스트 메시지입니다. |
| startDate | string | 보고서 배포가 시작되는 날짜입니다. |
| endDate | string | 보고서 배포가 끝나는 날짜입니다. |
| frequency | string | 보고서를 얼마나 자주 보낼지 지정합니다. `once`, `hourly`, `daily`, `weekly`, `monthly`, `last` 또는 `custom`일 수 있습니다.<br/><br/>`last` - 보고서를 매월 마지막 날로 예약합니다.<br/><br/>`custom` - 보고서를 사용자 지정 간격으로 보내도록 예약합니다.<br/>`intervalFrequency`와 `intervalAmount`를 지정해야 합니다. 예를 들어 2주마다인 경우 2가 `intervalAmount`이고 `weeks`가 `intervalFrequency`입니다. |
| intervalFrequency | string | `custom` 간격의 유형입니다. `hours`, `days`, `weeks`, `months` 중 하나입니다. |
| intervalAmount | number | `custom` 간격의 양입니다. |
| workdaysOnly | string | 월요일부터 금요일까지만 보고서를 보냅니다. `hourly` 및 `daily` 유형의 일정에 적용됩니다. |
| timeZone | string | 보고서 실행을 예약하는 데 사용되는 시간대입니다. |
| orientation | string | `portrait` 또는 `landscape`일 수 있습니다. |
| layout | string | `grid` 또는 `simple`일 수 있습니다. |
| enableDashboardUrl | bool | 보고서 이메일 하단에 대시보드 url을 추가합니다. |
| formats | []string | 보고서에 생성할 첨부 파일의 종류를 지정합니다. `csv`, `pdf`, `image`가 있습니다.<br/>`pdf`가 기본값입니다.<br/>`csv`는 각 테이블 패널의 CSV 파일을 첨부합니다.<br/>`image`는 대시보드의 이미지를 이메일 본문에 삽입합니다. |
| dashboards | []object | 보고서를 생성할 대시보드입니다.<br/> 아래의 "보고서 대시보드 스키마" 절을 참고하세요. |

#### 보고서 대시보드 스키마

| 필드 이름 | 데이터 타입 | 설명 |
| ------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| dashboard.uid | string | 대시보드 [UID](dashboard_versions.md)입니다. |
| timeRange.from | string | 대시보드 시간 범위의 시작입니다. |
| timeRange.to | string | 대시보드 시간 범위의 끝입니다. |
| reportVariables.<variableName> | string | 이 보고서의 템플릿 변수를 담은 JSON 형식의 키-값 쌍입니다. 비어 있으면 보고서 대시보드의 템플릿 변수가 사용됩니다. |

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 35

{
	"id": 4,
	"message": "Report created"
}
```

### 상태 코드

- **200** – 성공
- **400** – 잘못된 요청(유효하지 않은 json, 누락되었거나 유효하지 않은 필드 값 등).
- **403** - 금지됨(보고서 또는 보고서에 사용된 대시보드에 대한 접근이 거부됨).
- **500** - 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 업데이트하기

`PUT /api/reports/:id`

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------- | --------------------------------------------------------- |
| reports:write | reports:\*</br>reports:id:\*</br>reports:1(단일 보고서) |

### 요청 예제

필드 설명은 [JSON 본문 스키마](#config-json-body-schema)를 참고하세요.

```http
GET /api/reports HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
	"name": "Updated Report",
	"recipients": "example-report@grafana.com",
	"replyTo": "",
	"message": "Hello, please, find the report attached",
	"schedule": {
		"frequency": "hourly",
		"timeZone": "Africa/Cairo",
		"workdaysOnly": true,
		"startDate": "2022-10-10T10:00:00+02:00",
		"endDate": "2022-11-20T19:00:00+02:00"
	},
	"options": {
		"orientation": "landscape",
		"layout": "grid",
	},
	"enableDashboardUrl": true,
	"state": "scheduled",
	"dashboards": [
		{
			"dashboard": {
				"id": 463,
				"uid": "7MeksYbmk",
				"name": "Alerting with TestData"
			},
			"timeRange": {
				"from": "2022-08-08T15:00:00+02:00",
				"to": "2022-09-02T17:00:00+02:00"
			},
			"reportVariables": {
				"variable1": "Value1"
			}
		}
	],
	"formats": [
		"pdf",
		"csv"
	]
}
```

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 28

{
	"message": "Report updated"
}
```

### 상태 코드

- **200** – 성공
- **400** – 잘못된 요청(유효하지 않은 json, 누락되었거나 유효하지 않은 필드 값 등).
- **401** - 인증에 실패했습니다. [인증 API](../authentication.md)를 참고하세요.
- **403** – 금지됨(보고서 또는 보고서에 사용된 대시보드에 대한 접근이 거부됨).
- **404** – 찾을 수 없음(해당 보고서가 존재하지 않음).
- **500** – 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 삭제하기

`DELETE /api/reports/:id`

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | --------------------------------------------------------- |
| reports:delete | reports:\*</br>reports:id:\*</br>reports:1(단일 보고서) |

### 요청 예제

```http
DELETE /api/reports/6 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 39

{
	"message": "Report config was removed"
}
```

### 상태 코드

- **200** – 성공
- **400** – 잘못된 요청(유효하지 않은 보고서 ID).
- **401** - 인증에 실패했습니다. [인증 API](../authentication.md)를 참고하세요.
- **404** - 찾을 수 없음(이 ID를 가진 보고서가 존재하지 않음).
- **500** - 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 보내기

`POST /api/reports/email`

보고서를 생성하여 보냅니다. 이 API는 보고서가 생성될 때까지 기다린 뒤 반환합니다. 클라이언트의 타임아웃을 최소 60초로 설정하는 것을 권장합니다.

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------ | ----- |
| reports:send | 해당 없음 |

### 요청 예제

```http
POST /api/reports/email HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "id":"3",
  "useEmailsFromReport": true
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 설명 |
| ------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| id | string | 보낼 보고서의 ID입니다. 보고서를 편집할 때 URL에 있는 것과 같으며, 대시보드의 ID와 혼동하지 마세요. 필수입니다. |
| emails | string | 보고서를 보낼 이메일의 쉼표로 구분된 목록입니다. 보고서의 이메일을 재정의합니다. `useEmailsFromReport`가 없으면 필수입니다. |
| useEmailsFromReport | boolean | 보고서에 지정된 이메일로 보고서를 보냅니다. `emails`가 없으면 필수입니다. |

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 29

{"message":"Report was sent"}
```

### 상태 코드

- **200** – 보고서가 전송되었습니다.
- **400** – 잘못된 요청(유효하지 않은 json, 누락된 content-type, 누락되었거나 유효하지 않은 필드 등).
- **401** - 인증에 실패했습니다. [인증 API](../authentication.md)를 참고하세요.
- **403** - 금지됨(보고서 또는 보고서에 사용된 대시보드에 대한 접근이 거부됨).
- **404** - 보고서를 찾을 수 없습니다.
- **500** - 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 브랜딩 설정 조회하기

`GET /api/reports/settings`

전역이며 모든 보고서에 사용되는 보고서 브랜딩 설정을 반환합니다.

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------------- | ----- |
| reports.settings:read | 해당 없음 |

### 요청 예제

```http
GET /api/reports/settings HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 181

{
	"id": 1,
	"userId": 1,
	"orgId": 1,
	"branding": {
		"reportLogoUrl": "",
		"emailLogoUrl": "",
		"emailFooterMode": "sent-by",
		"emailFooterText": "Grafana Labs",
		"emailFooterLink": "https://grafana.com/"
	}
}
```

### 상태 코드

- **200** – 성공
- **401** - 인증에 실패했습니다. [인증 API](../authentication.md)를 참고하세요.
- **500** - 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 보고서 브랜딩 설정 저장하기

`POST /api/reports/settings`

설정이 없으면 생성하고, 있으면 업데이트합니다. 이 설정은 전역이며 모든 보고서에 사용됩니다.

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------- | ----- |
| reports.settings:write | 해당 없음 |

### 요청 예제

```http
POST /api/reports/settings HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
	"branding": {
		"reportLogoUrl": "https://grafana.com/reportLogo.jpg",
		"emailLogoUrl": "https://grafana.com/emailLogo.jpg",
		"emailFooterMode": "sent-by",
		"emailFooterText": "Grafana Labs",
		"emailFooterLink": "https://grafana.com/"
	}
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 설명 |
| ------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| branding.reportLogoUrl | string | 보고서의 모든 페이지에 로고로 사용되는 이미지의 URL입니다. |
| branding.emailLogoUrl | string | 이메일에 로고로 사용되는 이미지의 URL입니다. |
| branding.emailFooterMode | string | `sent-by` 또는 `none`일 수 있습니다.<br/>`sent-by`는 이메일에 "Sent by `branding.emailFooterText`" 바닥글 링크를 추가합니다. `branding.emailFooterText`와 `branding.emailFooterLink` 필드에 값을 지정해야 합니다.<br/>`none`은 이메일에 "Sent by" 바닥글 링크를 추가하지 않습니다. |
| branding.emailFooterText | string | 이메일의 "Sent by" 바닥글에 추가되는 URL의 텍스트입니다. |
| branding.emailFooterLink | string | 이메일의 "Sent by" 바닥글에 추가되는 URL 주소 값입니다. |

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 35

{
	"message": "Report settings saved"
}
```

### 상태 코드

- **200** – 성공
- **400** – 잘못된 요청(유효하지 않은 json, 누락되었거나 유효하지 않은 필드 값 등).
- **401** - 인증에 실패했습니다. [인증 API](../authentication.md)를 참고하세요.
- **500** - 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.

## 테스트 이메일 보내기

`POST /api/reports/test-email`

보고서를 데이터베이스에 저장하지 않고 보고서가 포함된 테스트 이메일을 보냅니다.

#### 필요한 권한

설명은 [소개](#reporting-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------ | ----- |
| reports:send | 해당 없음 |

### 요청 예제

필드 설명은 [JSON 본문 스키마](#config-json-body-schema)를 참고하세요.

```http
POST /api/reports/test-email HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{{
	"name": "Report 4",
	"recipients": "example-report@grafana.com",
	"replyTo": "",
	"message": "Hello, please, find the report attached",
	"schedule": {
		"startDate": "2022-10-02T10:00:00+02:00",
		"endDate": "2022-11-02T20:00:00+02:00",
		"frequency": "daily",
		"intervalFrequency": "",
		"intervalAmount": 0,
		"workdaysOnly": true,
		"timeZone": "Europe/Warsaw"
	},
	"options": {
		"orientation": "landscape",
		"layout": "grid"
	},
	"enableDashboardUrl": true,
	"dashboards": [
		{
			"dashboard": {
				"uid": "7MeksYbmk",
			},
			"timeRange": {
				"from": "2022-08-08T15:00:00+02:00",
				"to": "2022-09-02T17:00:00+02:00"
			},
			"reportVariables": {
				"variable1": "Value1"
			}
		}
	],
	"formats": [
		"pdf",
		"csv"
	]
}
```

### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 29

{
	"message": "Test email sent"
}
```

### 상태 코드

- **200** – 성공
- **400** – 잘못된 요청(유효하지 않은 json, 누락되었거나 유효하지 않은 필드 값 등).
- **401** - 인증에 실패했습니다. [인증 API](../authentication.md)를 참고하세요.
- **403** - 금지됨(보고서 또는 보고서에 사용된 대시보드에 대한 접근이 거부됨).
- **500** - 예기치 않은 오류 또는 잘못된 서버 구성입니다. 자세한 내용은 서버 로그를 참고하세요.
