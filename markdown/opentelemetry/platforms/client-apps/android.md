<!-- 원문: https://opentelemetry.io/docs/platforms/client-apps/android/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Android

오픈텔레메트리 Android는 네이티브 Android 애플리케이션에 관측 가능성을 제공한다. [오픈텔레메트리 Java](../../languages/java/index.md) 생태계를 기반으로 구축되었으며, 모바일 환경에 맞춘 자동 계측, 실제 사용자 모니터링(RUM), 수동 계측 기능을 제공한다.

## 기능 {#기능}

오픈텔레메트리 Android에는 다음과 같은 주요 기능이 있다.

- **자동 계측**: 일반적인 Android 패턴을 위한 내장 모듈:
    - Activity 수명 주기
    - Fragment 수명 주기
    - ANR(Application Not Responding) 감지
    - 크래시 보고
    - 네트워크 변경 감지
    - 느리거나 멈춘 프레임 렌더링 감지
    - 시작 시간 측정
    - 화면 방향
    - 뷰 클릭 이벤트
- **세션 관리**: 구성 가능한 비활성 타임아웃과 최대 세션 수명으로 사용자 세션을 추적한다.
- **오프라인 버퍼링**: 디바이스가 오프라인일 때 텔레메트리 데이터를 버퍼링하는 디스크 지속성으로, 네트워크 중단 중에도 데이터 손실이 없도록 한다.
- **속성 제거**: 개인 정보 보호 규정을 준수하기 위해 내보내기 전에 스팬 속성을 가리거나 수정하는 기능.

## 시작하기 {#시작하기}

### 사전 요구 사항 {#사전-요구-사항}

- Android SDK 21(Lollipop) 이상
- Kotlin을 사용하는 Gradle 프로젝트(Java도 가능할 수 있음)

### Gradle 설정 {#gradle-설정}

앱 수준의 `build.gradle.kts` 파일에 오픈텔레메트리 Android 에이전트 의존성을 추가한다. BOM(Bill of Materials)을 사용해 버전을 관리한다.

```kotlin
dependencies {
    implementation(platform("io.opentelemetry.android:opentelemetry-android-bom:1.9.0"))
    implementation("io.opentelemetry.android:android-agent")
}
```

!!! note

    최신 버전은 [오픈텔레메트리 Android 릴리스](https://github.com/open-telemetry/opentelemetry-android/releases)에서 확인한다.


### 에이전트 초기화 {#에이전트-초기화}

`Application` 클래스의 `onCreate()` 메서드에서 오픈텔레메트리를 초기화한다.

```kotlin
class MyApplication : Application() {
    lateinit var openTelemetryRum: OpenTelemetryRum

    override fun onCreate() {
        super.onCreate()
        openTelemetryRum = initializeOpenTelemetry(this)
    }
}

private fun initializeOpenTelemetry(context: Context): OpenTelemetryRum =
    OpenTelemetryRumInitializer.initialize(
        context = context,
        configuration = {
            httpExport {
                baseUrl = "https://your-collector-endpoint:4318"
                baseHeaders = mapOf("Authorization" to "Bearer <token>")
            }
            instrumentations {
                // All instrumentations are enabled by default.
                // Disable specific ones as needed:
                slowRendering { enabled(false) }
            }
            session {
                backgroundInactivityTimeout = 15.minutes
                maxLifetime = 4.days
            }
        }
    )
```

## 구성 {#구성}

오픈텔레메트리 Android는 위의 초기화 예시에서 보듯이 구성에 Kotlin DSL을 사용한다. 다음 표는 사용할 수 있는 구성 옵션을 설명한다.

### 구성 옵션 {#구성-옵션}

| 블록 | 설명 |
| --- | --- |
| `httpExport { baseUrl }` | 텔레메트리를 내보낼 OTLP 엔드포인트 URL |
| `httpExport { baseHeaders }` | 내보내기 요청에 포함할 커스텀 헤더 |
| `globalAttributes` | 모든 텔레메트리에 추가되는 속성 |
| `session { backgroundInactivityTimeout }` | 새 세션을 시작하기 전의 비활성 타임아웃 |
| `session { maxLifetime }` | 최대 세션 수명 |
| `instrumentations` | 개별 자동 계측 모듈 구성 |

## 자동 계측 {#자동-계측}

오픈텔레메트리 Android는 활성화하거나 비활성화할 수 있는 자동 계측 모듈을 제공한다. 방출되는 텔레메트리와 구성 옵션을 포함해 각 계측에 대한 자세한 정보는 링크된 문서를 참고한다.

### Activity 수명 주기 {#activity-수명-주기}

Activity 수명 주기 이벤트(`onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`)의 스팬을 자동으로 캡처한다. [Activity 계측](https://github.com/open-telemetry/opentelemetry-android/blob/main/instrumentation/activity/README.md)을 참고한다.

### Fragment 수명 주기 {#fragment-수명-주기}

Fragment 수명 주기 이벤트의 스팬을 캡처하며, 단일 Activity 아키텍처 안에서 내비게이션을 추적하는 데 유용하다. [Fragment 계측](https://github.com/open-telemetry/opentelemetry-android/blob/main/instrumentation/fragment/README.md)을 참고한다.

### ANR 감지 {#anr-감지}

ANR(Application Not Responding) 상태를 감지해 스팬으로 보고하며, UI 스레드 차단 문제를 식별하는 데 도움을 준다. [ANR 계측](https://github.com/open-telemetry/opentelemetry-android/blob/main/instrumentation/anr/README.md)을 참고한다.

### 크래시 보고 {#크래시-보고}

처리되지 않은 예외를 캡처해 스택 트레이스와 함께 보고하므로, 크래시를 사용자 세션 및 트레이스와 연관 지을 수 있다. [크래시 계측](https://github.com/open-telemetry/opentelemetry-android/blob/main/instrumentation/crash/README.md)을 참고한다.

### 네트워크 모니터링 {#네트워크-모니터링}

네트워크 상태 변경을 감지하고 텔레메트리에 연결 정보를 추가해, 오류 발생 시의 네트워크 상태를 이해하는 데 도움을 준다. [네트워크 계측](https://github.com/open-telemetry/opentelemetry-android/blob/main/instrumentation/network/README.md)을 참고한다.

### 느린 프레임과 멈춘 프레임 {#느린-프레임과-멈춘-프레임}

프레임 렌더링 성능을 모니터링하고 느린 렌더링(>16ms)과 멈춘 프레임(>700ms)을 보고해 UI 성능 병목을 식별하는 데 도움을 준다. [느린 렌더링 계측](https://github.com/open-telemetry/opentelemetry-android/blob/main/instrumentation/slowrendering/README.md)을 참고한다.

## 수동 계측 {#수동-계측}

수동 계측을 위해 오픈텔레메트리 API에 접근한다.

```kotlin
val openTelemetry = openTelemetryRum.openTelemetry
val tracer = openTelemetry.getTracer("com.example.myapp")

val span = tracer.spanBuilder("my-operation")
    .startSpan()

try {
    span.makeCurrent().use {
        // Your code here
    }
} finally {
    span.end()
}
```

## HTTP 클라이언트 계측 {#http-클라이언트-계측}

네트워크 요청을 트레이스하도록 OkHttp 클라이언트를 계측한다.

```kotlin
val okHttpClient = OkHttpTelemetry.builder(openTelemetryRum.openTelemetry)
    .build()
    .newCallFactory(OkHttpClient.Builder().build())
```

## 모범 사례 {#모범-사례}

### 리소스 제약 {#리소스-제약}

모바일 디바이스는 리소스가 제한되어 있다. 다음 모범 사례를 고려한다.

- **배치 내보내기**: 네트워크 호출과 배터리 소모를 줄이기 위해 배치 처리가 기본적으로 활성화되어 있다.
- **샘플링**: 대표성 있는 텔레메트리를 유지하면서 데이터 볼륨을 줄이는 샘플링 전략을 구현한다.
- **오프라인 버퍼링**: 간헐적인 연결에 대처하기 위해 디스크 지속성이 기본적으로 활성화되어 있다.

### 개인 정보 보호 고려 사항 {#개인-정보-보호-고려-사항}

- 속성 제거를 사용해 내보내기 전에 민감한 데이터를 제거한다.
- 텔레메트리 수집에 대한 사용자 동의 요구 사항을 고려한다.
- 스팬 이름이나 속성에 개인 식별 정보(PII)를 캡처하지 않는다.

### 테스트 {#테스트}

에뮬레이터로 테스트할 때는 호스트 주소로 `10.0.2.2`를 사용해 로컬 머신의 컬렉터에 도달한다.

```kotlin
httpExport {
    baseUrl = "http://10.0.2.2:4318"
}
```

## 자료 {#자료}

- [오픈텔레메트리 Android GitHub](https://github.com/open-telemetry/opentelemetry-android)
- [오픈텔레메트리 Java 문서](../../languages/java/index.md)
- [Android 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/registry/android/)
- [예시 애플리케이션](https://github.com/open-telemetry/opentelemetry-android/tree/main/demo-app)

## 도움말과 피드백 {#도움말과-피드백}

질문이 있으면 [GitHub 이슈](https://github.com/open-telemetry/opentelemetry-android/issues)나 [CNCF Slack](https://slack.cncf.io/)의 [#otel-android](https://cloud-native.slack.com/archives/C05J0T9K27Q) 채널을 통해 문의한다.
