<!-- 원문: https://opentelemetry.io/docs/demo/services/frontend/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 프론트엔드

프론트엔드는 사용자에게 UI를 제공할 뿐만 아니라, UI나 다른 클라이언트가 사용하는
API를 제공하는 역할을 한다. 이 애플리케이션은 [Next.JS](https://nextjs.org/)를
기반으로 리액트(React) 웹 UI와 API 라우트를 제공한다.

[프론트엔드 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/frontend/)

## 서버 계측 {#server-instrumentation}

Node.js 애플리케이션을 시작할 때 필요 노드 모듈을 미리 불러와 SDK와 자동 계측을 초기화하는 것을 권장한다. 오픈텔레메트리(OpenTelemetry) Node.js SDK를 초기화할 때 사용할 자동 계측 라이브러리를 선택적으로 지정하거나, 널리 사용되는 프레임워크 대부분을 포함하는 `getNodeAutoInstrumentations()` 함수를 사용할 수 있다. `utils/telemetry/Instrumentation.js` 파일에는 OTLP 내보내기, 리소스 속성, 서비스 이름에 대한 표준 [오픈텔레메트리 환경 변수](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/)를 기반으로 SDK와 자동 계측을 초기화하는 데 필요한 모든 코드가 포함되어 있다. 트레이스, 메트릭, 로그는 protobuf 인코딩을 사용하는 OTLP/HTTP로 `OTEL_EXPORTER_OTLP_ENDPOINT`에 내보내며, 이 값의 기본값은 오픈텔레메트리 컬렉터의 OTLP/HTTP 포트(`4318`)이다.

```javascript
const { NodeSDK } = require('@opentelemetry/sdk-node');
const {
  BaggageSpanProcessor,
} = require('@opentelemetry/baggage-span-processor');
// ... other require() calls elided for brevity.

const BAGGAGE_SPAN_ATTRIBUTES = ['session.id', 'enduser.id'];

const sdk = new NodeSDK({
  instrumentations: getNodeAutoInstrumentations(),
  spanProcessors: [
    new BaggageSpanProcessor((key) => BAGGAGE_SPAN_ATTRIBUTES.includes(key)),
    new BatchSpanProcessor({ exporter: new OTLPTraceExporter() }),
  ],
  logRecordProcessors: [
    new BatchLogRecordProcessor({ exporter: new OTLPLogExporter() }),
  ],
  metricReaders: [
    new PeriodicExportingMetricReader({ exporter: new OTLPMetricExporter() }),
  ],
  resourceDetectors: [
    containerDetector,
    envDetector,
    hostDetector,
    osDetector,
    processDetector,
    alibabaCloudEcsDetector,
    awsEksDetector,
    awsEc2Detector,
    gcpDetector,
  ],
});

sdk.start();
```

`BaggageSpanProcessor`는 브라우저가 보낸 `session.id`와 `enduser.id` 배기지 항목을 모든 서버 스팬에 복사한다. 이렇게 하면 요청의 서버 스팬이 해당 요청을 시작한 브라우저 스팬과 동일한 세션을 갖게 된다.

Node.js에서 필요한 모듈은 `--require` 명령줄 인수를 사용하여 로드된다.
`package.json`의 `scripts.start` 섹션에 이를 지정하고 `npm start`로
애플리케이션을 시작하면 된다.

```json
"scripts": {
  "start": "node --require ./Instrumentation.js server.js",
},
```

## 트레이스 {#traces}

### 스팬 예외 및 상태 {#span-exceptions-and-status}

스팬 객체의 `recordException` 함수를 사용하여 처리된 오류의 전체 스택 트레이스를 포함하는 스팬 이벤트를 생성할 수 있다. 예외를 기록할 때는 스팬의 상태도 그에 맞게 설정해야 한다. `utils/telemetry/InstrumentationMiddleware.ts` 파일에 있는 `NextApiHandler` 함수의 catch 블록에서 이를 확인할 수 있으며, 이 함수는 HTTP 자동 계측이 생성한 활성 스팬을 가져온다.

```typescript
const span = trace.getSpan(context.active()) as Span;
// ...
span.recordException(error as Exception);
span.setStatus({ code: SpanStatusCode.ERROR });
```

## 브라우저 계측 {#browser-instrumentation}

프론트엔드가 제공하는 웹 UI도 웹 브라우저용으로 계측된다. 오픈텔레메트리 계측은
`pages/_app.tsx`에 있는 Next.js App 컴포넌트의 일부로 포함된다. 여기서 계측을
임포트하고 초기화한다.

```typescript
import FrontendTracer from '../utils/telemetry/FrontendTracer';

if (typeof window !== 'undefined') {
  FrontendTracer();
  // ... OpenFeature setup elided for brevity.
}
```

`utils/telemetry/FrontendTracer.ts` 파일은 `@opentelemetry/browser-sdk`의 `startBrowserSdk`를 사용하여 [오픈텔레메트리 브라우저 SDK](https://github.com/open-telemetry/opentelemetry-browser)를 초기화한다. 브라우저 SDK가 트레이서 및 로거 프로바이더, 전파자, 컨텍스트 매니저, OTLP/HTTP 배치 프로세서를 관리하므로 이를 직접 조합할 필요가 없다. 계측은 `@opentelemetry/browser-instrumentation` 패키지에서 제공한다.

브라우저는 다음을 생성한다.

- fetch, XHR, 문서 로드에 대한 **스팬**.
- 클릭과 같은 사용자 동작, 웹 바이탈, 오류, 콘솔 메시지, 내비게이션, 그리고 리소스, 내비게이션, 요소, 긴 애니메이션 프레임 타이밍에 대한 **이벤트**(OTLP 로그로 내보냄).

스팬은 `NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`로, 이벤트는 `NEXT_PUBLIC_OTEL_EXPORTER_OTLP_LOGS_ENDPOINT`로 내보낸다. 두 값은 각각 `PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`와 `PUBLIC_OTEL_EXPORTER_OTLP_LOGS_ENDPOINT` 환경 변수로 채워지며, 이 환경 변수는 오픈텔레메트리 컬렉터로 전달하는 frontend-proxy의 `/otlp-http` 라우트를 가리킨다. 합성 요청의 경우에는 [배기지](#baggage)에서 설명하는 것처럼 둘 다 컬렉터를 직접 가리킨다. fetch, XHR, 리소스 타이밍 계측은 두 내보내기 URL을 모두 무시하므로 SDK가 자신의 내보내기를 추적하지 않는다.

각 스팬과 로그 레코드는 다음을 추가하는 프로세서에 의해 보강된다.

- 브라우저 SDK 세션 매니저에서 가져온 `session.id`.
- 현재 페이지 URL과 같은 문서 속성.
- `EnduserIdProcessor`와 `EnduserIdLogRecordProcessor`를 통해 추가되는 데모 세션 사용자 ID인 `enduser.id`.

부하 생성기가 보낸 브라우저 요청을 표시하기 위해 fetch와 XHR 계측에 `applyCustomAttributesOnSpan` 설정 함수를 지정한다. 이 함수는 `IS_SYNTHETIC_REQUEST` 값으로 `demo.synthetic_request` 속성을 설정하여 모든 브라우저 측 요청 스팬에 이 속성이 포함되도록 한다.

```typescript
import { ConsoleInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/console';
import { DocumentLoadInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/document-load';
import { FetchInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/fetch';
import { XhrInstrumentation } from '@opentelemetry/browser-instrumentation/experimental/xhr';
// ... other instrumentation imports elided for brevity.
import { startBrowserSdk } from '@opentelemetry/browser-sdk';
import { browserDetector } from '@opentelemetry/browser-sdk/browser-detector';
import {
  createDocumentLogRecordProcessor,
  createDocumentSpanProcessor,
  createLocationDocumentProvider,
} from '@opentelemetry/browser-sdk/document';
import {
  createSessionLogRecordProcessor,
  createSessionSpanProcessor,
} from '@opentelemetry/browser-sdk/session';
import { sessionManager } from './BrowserSession';
import { EnduserIdLogRecordProcessor } from './EnduserIdLogRecordProcessor';
import { EnduserIdProcessor } from './EnduserIdProcessor';

const {
  NEXT_PUBLIC_OTEL_SERVICE_NAME = '',
  NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = '',
  NEXT_PUBLIC_OTEL_EXPORTER_OTLP_LOGS_ENDPOINT = '',
  IS_SYNTHETIC_REQUEST = '',
} = typeof window !== 'undefined' ? window.ENV : {};

const tracesUrl =
  NEXT_PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
  'http://localhost:4318/v1/traces';
const logsUrl =
  NEXT_PUBLIC_OTEL_EXPORTER_OTLP_LOGS_ENDPOINT ||
  'http://localhost:4318/v1/logs';
const exportUrls = [tracesUrl, logsUrl];

const batchProcessorConfig = { scheduledDelayMillis: 500 };

const FrontendTracer = async () => {
  await sessionManager.start();

  const documentProvider = createLocationDocumentProvider();

  const sdk = startBrowserSdk({
    serviceName: NEXT_PUBLIC_OTEL_SERVICE_NAME,
    resourceAttributes: browserDetector.detect().attributes,
    traces: {
      processors: [
        createSessionSpanProcessor(sessionManager),
        createDocumentSpanProcessor(documentProvider),
        new EnduserIdProcessor(),
      ],
      exportConfig: { url: tracesUrl },
      batchProcessorConfig,
    },
    logs: {
      processors: [
        createSessionLogRecordProcessor(sessionManager),
        createDocumentLogRecordProcessor(documentProvider),
        new EnduserIdLogRecordProcessor(),
      ],
      exportConfig: { url: logsUrl },
      batchProcessorConfig,
    },
    instrumentations: [
      new ConsoleInstrumentation(),
      // ... other event instrumentations elided for brevity.
      new DocumentLoadInstrumentation(),
      new FetchInstrumentation({
        propagateTraceHeaderCorsUrls: [/.*/],
        ignoreUrls: exportUrls,
        applyCustomAttributesOnSpan(span) {
          span.setAttribute('demo.synthetic_request', IS_SYNTHETIC_REQUEST);
        },
      }),
      new XhrInstrumentation({
        propagateTraceHeaderCorsUrls: [/.*/],
        ignoreUrls: exportUrls,
        applyCustomAttributesOnSpan(span) {
          span.setAttribute('demo.synthetic_request', IS_SYNTHETIC_REQUEST);
        },
      }),
    ],
  });

  if (sdk.invalidConfig) {
    throw new Error(
      'Browser SDK failed to start due to an invalid configuration',
    );
  }
};

export default FrontendTracer;
```

### 브라우저 세션 {#browser-sessions}

`utils/telemetry/BrowserSession.ts` 파일은 브라우저 SDK가 사용하는 세션 매니저를 생성한다. 세션 ID는 로컬 스토리지에 저장되며, 30분 동안 활동이 없거나 최대 지속 시간인 4시간이 지나면 교체된다.

```typescript
import {
  createDefaultSessionIdGenerator,
  createLocalStorageSessionStore,
  createSessionManager,
} from '@opentelemetry/browser-sdk/session';

export const sessionManager = createSessionManager({
  sessionIdGenerator: createDefaultSessionIdGenerator(),
  sessionStore: createLocalStorageSessionStore(),
  maxDuration: 4 * 60 * 60,
  inactivityTimeout: 30 * 60,
});
```

## 메트릭 {#metrics}

추후 작성 예정

## 로그 {#logs}

서버에서 프론트엔드는 로깅에 [Pino](https://getpino.io/)를 사용한다. 로거는 `utils/telemetry/logger.ts`에서 생성되며, `getNodeAutoInstrumentations()`에 포함된 Pino 계측은 Node.js SDK의 `BatchLogRecordProcessor`와 OTLP 로그 익스포터를 통해 로그 레코드를 활성 트레이스와 연관 지어 보낸다. `utils/telemetry/InstrumentationMiddleware.ts`의 `NextApiHandler` 함수는 모든 API 요청을 기록하며, 주문 처리 API 라우트는 접수된 주문과 실패를 기록한다.

```typescript
logger.info(
  {
    [ATTR_HTTP_REQUEST_METHOD]: request.method,
    [ATTR_URL_PATH]: urlPath,
    [ATTR_HTTP_RESPONSE_STATUS_CODE]: httpStatus,
  },
  'API request completed',
);
```

브라우저 SDK가 생성하는 브라우저 이벤트에는 이벤트 이름과 속성만 있고 본문이나 심각도 텍스트는 없다. 로그 UI에서 이를 읽기 쉽게 유지하기 위해, 오픈텔레메트리 컬렉터는 로그 파이프라인에서 `transform/browser_events` 프로세서를 사용하여 이벤트 이름으로 로그 본문을 설정하고 심각도 번호에서 심각도 텍스트를 도출한다.


## 배기지(Baggage) {#baggage}

프론트엔드에서는 오픈텔레메트리 배기지를 사용하여 요청이 합성 요청(부하 생성기에서 보낸 요청)인지 확인한다. 페이지가 서버에서 렌더링될 때 `pages/_document.tsx`는 `synthetic_request` 배기지 항목을 읽는다. 합성 요청의 경우 브라우저 내보내기 엔드포인트는 frontend-proxy 대신 컬렉터의 OTLP/HTTP 포트를 직접 가리키며, 브라우저 SDK가 요청 스팬에 `demo.synthetic_request` 속성을 추가하도록 `IS_SYNTHETIC_REQUEST`가 `true`로 설정된다.

배기지 항목이 설정되어 있는지 확인하려면 `propagation` API를 사용하여 배기지
헤더를 파싱하고, `baggage` API를 사용하여 항목을 가져오거나 설정할 수 있다.

```typescript
const baggage = propagation.getBaggage(context.active());
const isSyntheticRequest =
  baggage?.getEntry('synthetic_request')?.value === 'true';

const otlpTracesEndpoint = isSyntheticRequest
  ? `http://${OTEL_COLLECTOR_HOST}:4318/v1/traces`
  : PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
```

배기지는 브라우저 세션을 백엔드로 전파하는 데에도 사용된다. 각 API 호출 전에 `gateways/Api.gateway.ts`는 브라우저 SDK 세션 매니저에서 가져온 값으로 `session.id` 항목을 설정하고, 데모 세션 사용자 ID로 `enduser.id` 항목을 설정한다. 서버에서는 [서버 계측](#server-instrumentation)에서 설명한 것처럼 `BaggageSpanProcessor`가 두 항목을 서버 스팬에 복사한다.

```typescript
const baggage = propagation.getActiveBaggage() || propagation.createBaggage();
const sessionId = sessionManager.getSessionId();
let newBaggage = baggage.setEntry(AttributeNames.ENDUSER_ID, { value: userId });
if (sessionId) {
  newBaggage = newBaggage.setEntry(AttributeNames.SESSION_ID, {
    value: sessionId,
  });
}
const newContext = propagation.setBaggage(context.active(), newBaggage);
```
