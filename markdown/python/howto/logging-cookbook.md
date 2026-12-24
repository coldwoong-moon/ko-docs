<!-- 원문: https://docs.python.org/3.15/howto/logging-cookbook.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 로깅 요리책

이 페이지에는 과거에 유용하다고 알려진 로깅 관련 조리법이 여러 개 있습니다. 자습서와 레퍼런스 정보에 대한 링크는 [기타 자료](#cookbook-ref-links)를 참조하세요.

## 여러 모듈에서 로깅 사용하기

`logging.getLogger('someLogger')` 를 여러 번 호출하면 같은 로거 객체에 대한 참조가 반환됩니다. 같은 모듈 내에서뿐만 아니라, 같은 파이썬 인터프리터 프로세스에 있는 한, 여러 모듈에서도 마찬가지입니다. 참조가 같은 객체를 가리킨다는 것에 더해, 응용 프로그램 코드는 하나의 모듈에서 부모 로거를 정의 및 구성하고 별도의 모듈에서 자식 로거를 생성 (구성하지 않음) 할 수 있으며, 자식에 대한 모든 로거 호출은 부모로 전달됩니다. 다음은 메인 모듈입니다:

```python
import logging
import auxiliary_module

# create logger with 'spam_application'
logger = logging.getLogger('spam_application')
logger.setLevel(logging.DEBUG)
# create file handler which logs even debug messages
fh = logging.FileHandler('spam.log')
fh.setLevel(logging.DEBUG)
# create console handler with a higher log level
ch = logging.StreamHandler()
ch.setLevel(logging.ERROR)
# create formatter and add it to the handlers
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
fh.setFormatter(formatter)
ch.setFormatter(formatter)
# add the handlers to the logger
logger.addHandler(fh)
logger.addHandler(ch)

logger.info('creating an instance of auxiliary_module.Auxiliary')
a = auxiliary_module.Auxiliary()
logger.info('created an instance of auxiliary_module.Auxiliary')
logger.info('calling auxiliary_module.Auxiliary.do_something')
a.do_something()
logger.info('finished auxiliary_module.Auxiliary.do_something')
logger.info('calling auxiliary_module.some_function()')
auxiliary_module.some_function()
logger.info('done with auxiliary_module.some_function()')
```

다음은 보조 모듈입니다:

```python
import logging

# create logger
module_logger = logging.getLogger('spam_application.auxiliary')

class Auxiliary:
    def __init__(self):
        self.logger = logging.getLogger('spam_application.auxiliary.Auxiliary')
        self.logger.info('creating an instance of Auxiliary')

    def do_something(self):
        self.logger.info('doing something')
        a = 1 + 1
        self.logger.info('done doing something')

def some_function():
    module_logger.info('received a call to "some_function"')
```

출력은 이렇게 됩니다:

```text
2005-03-23 23:47:11,663 - spam_application - INFO -
   creating an instance of auxiliary_module.Auxiliary
2005-03-23 23:47:11,665 - spam_application.auxiliary.Auxiliary - INFO -
   creating an instance of Auxiliary
2005-03-23 23:47:11,665 - spam_application - INFO -
   created an instance of auxiliary_module.Auxiliary
2005-03-23 23:47:11,668 - spam_application - INFO -
   calling auxiliary_module.Auxiliary.do_something
2005-03-23 23:47:11,668 - spam_application.auxiliary.Auxiliary - INFO -
   doing something
2005-03-23 23:47:11,669 - spam_application.auxiliary.Auxiliary - INFO -
   done doing something
2005-03-23 23:47:11,670 - spam_application - INFO -
   finished auxiliary_module.Auxiliary.do_something
2005-03-23 23:47:11,671 - spam_application - INFO -
   calling auxiliary_module.some_function()
2005-03-23 23:47:11,672 - spam_application.auxiliary - INFO -
   received a call to 'some_function'
2005-03-23 23:47:11,673 - spam_application - INFO -
   done with auxiliary_module.some_function()
```

## 여러 스레드에서 로깅 하기

여러 스레드에서 로깅 하는데 특별한 노력이 필요하지는 않습니다. 다음 예제에서는 메인 (최초) 스레드와 다른 스레드에서의 로깅을 보여줍니다:

```python
import logging
import threading
import time

def worker(arg):
    while not arg['stop']:
        logging.debug('Hi from myfunc')
        time.sleep(0.5)

def main():
    logging.basicConfig(level=logging.DEBUG, format='%(relativeCreated)6d %(threadName)s %(message)s')
    info = {'stop': False}
    thread = threading.Thread(target=worker, args=(info,))
    thread.start()
    while True:
        try:
            logging.debug('Hello from main')
            time.sleep(0.75)
        except KeyboardInterrupt:
            info['stop'] = True
            break
    thread.join()

if __name__ == '__main__':
    main()
```

실행하면 스크립트는 다음과 같이 인쇄합니다:

```text
0 Thread-1 Hi from myfunc
   3 MainThread Hello from main
 505 Thread-1 Hi from myfunc
 755 MainThread Hello from main
1007 Thread-1 Hi from myfunc
1507 MainThread Hello from main
1508 Thread-1 Hi from myfunc
2010 Thread-1 Hi from myfunc
2258 MainThread Hello from main
2512 Thread-1 Hi from myfunc
3009 MainThread Hello from main
3013 Thread-1 Hi from myfunc
3515 Thread-1 Hi from myfunc
3761 MainThread Hello from main
4017 Thread-1 Hi from myfunc
4513 MainThread Hello from main
4518 Thread-1 Hi from myfunc
```

예상대로 로그 출력이 산재해 있음을 볼 수 있습니다. 물론, 이 방법은 여기에 표시된 것보다 많은 스레드에서도 작동합니다.

## 다중 처리기 및 포매터

로거는 일반 파이썬 객체입니다. [`addHandler()`](../library/logging.md#logging.Logger.addHandler "logging.Logger.addHandler") 메서드에는 추가할 수 있는 처리기의 수에 대한 최소 또는 최대 할당량이 없습니다. 때로는 응용 프로그램이 모든 심각도의 모든 메시지를 텍스트 파일에 기록하는 동시에, 에러 또는 그 이상을 콘솔에 기록하는 것이 유용 할 수 있습니다. 이렇게 설정하려면, 적절한 처리기를 구성하기만 하면 됩니다. 응용 프로그램 코드의 로깅 호출은 변경되지 않습니다. 다음은 앞의 간단한 모듈 기반 구성 예제를 약간 수정 한 것입니다:

```python
import logging

logger = logging.getLogger('simple_example')
logger.setLevel(logging.DEBUG)
# create file handler which logs even debug messages
fh = logging.FileHandler('spam.log')
fh.setLevel(logging.DEBUG)
# create console handler with a higher log level
ch = logging.StreamHandler()
ch.setLevel(logging.ERROR)
# create formatter and add it to the handlers
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
ch.setFormatter(formatter)
fh.setFormatter(formatter)
# add the handlers to logger
logger.addHandler(ch)
logger.addHandler(fh)

# 'application' code
logger.debug('debug message')
logger.info('info message')
logger.warning('warn message')
logger.error('error message')
logger.critical('critical message')
```

‘응용 프로그램’ 코드는 여러 처리기에 신경 쓰지 않습니다. 변경된 것은 *fh* 라는 새로운 처리기의 추가 및 구성뿐입니다.

중요도가 높거나 낮은 필터를 사용하여 새 처리기를 만드는 기능은 응용 프로그램을 작성하고 테스트할 때 매우 유용합니다. 디버깅을 위해 많은 `print` 문을 사용하는 대신에 `logger.debug` 를 사용하십시오: 나중에 삭제하거나 주석 처리해야 할 print 문과 달리, logger.debug 문은 소스 코드에서 그대로 유지될 수 있고, 그들을 다시 필요로 할 때까지 휴면 상태로 남아 있습니다. 그때, 필요한 유일한 변경은 로거 또는 처리기의 심각도 수준을 DEBUG로 수정하는 것입니다.

## 여러 대상으로 로깅 하기

다른 메시지 포맷으로 다른 상황에서 콘솔과 파일에 기록하려고 한다고 가정 해 봅시다. DEBUG 이상 수준의 메시지를 파일에 기록하고, 수준 INFO 이상인 메시지를 콘솔에 기록하려고 한다고 가정 해보십시오. 또한, 타임스탬프가 파일에는 포함되어야 하지만, 콘솔 메시지에는 없어야 한다고 가정합시다. 이렇게 하면 됩니다:

```python
import logging

# set up logging to file - see previous section for more details
logging.basicConfig(level=logging.DEBUG,
                    format='%(asctime)s %(name)-12s %(levelname)-8s %(message)s',
                    datefmt='%m-%d %H:%M',
                    filename='/tmp/myapp.log',
                    filemode='w')
# define a Handler which writes INFO messages or higher to the sys.stderr
console = logging.StreamHandler()
console.setLevel(logging.INFO)
# set a format which is simpler for console use
formatter = logging.Formatter('%(name)-12s: %(levelname)-8s %(message)s')
# tell the handler to use this format
console.setFormatter(formatter)
# add the handler to the root logger
logging.getLogger().addHandler(console)

# Now, we can log to the root logger, or any other logger. First the root...
logging.info('Jackdaws love my big sphinx of quartz.')

# Now, define a couple of other loggers which might represent areas in your
# application:

logger1 = logging.getLogger('myapp.area1')
logger2 = logging.getLogger('myapp.area2')

logger1.debug('Quick zephyrs blow, vexing daft Jim.')
logger1.info('How quickly daft jumping zebras vex.')
logger2.warning('Jail zesty vixen who grabbed pay from quack.')
logger2.error('The five boxing wizards jump quickly.')
```

실행하면 콘솔에는 다음과 같이 출력됩니다.

```text
root        : INFO     Jackdaws love my big sphinx of quartz.
myapp.area1 : INFO     How quickly daft jumping zebras vex.
myapp.area2 : WARNING  Jail zesty vixen who grabbed pay from quack.
myapp.area2 : ERROR    The five boxing wizards jump quickly.
```

파일에는 이렇게 기록됩니다.

```text
10-22 22:19 root         INFO     Jackdaws love my big sphinx of quartz.
10-22 22:19 myapp.area1  DEBUG    Quick zephyrs blow, vexing daft Jim.
10-22 22:19 myapp.area1  INFO     How quickly daft jumping zebras vex.
10-22 22:19 myapp.area2  WARNING  Jail zesty vixen who grabbed pay from quack.
10-22 22:19 myapp.area2  ERROR    The five boxing wizards jump quickly.
```

보시다시피 DEBUG 메시지는 파일에만 표시됩니다. 다른 메시지는 두 목적지로 전송됩니다.

이 예제는 콘솔과 파일 처리기를 사용하지만, 여러분이 선택하는 처리기의 수나 조합에 제약이 없습니다.

위에서 로그 파일 이름으로 `/tmp/myapp.log`를 선택한 것은 POSIX 시스템에서 임시 파일의 표준 위치를 사용한다는 것을 의미합니다. 윈도우에서는, 로그에 다른 디렉터리 이름을 선택해야 할 수도 있습니다 - 디렉터리가 존재하고 그 안에 파일을 만들고 갱신할 수 있는 권한이 있는지만 확인하십시오.

## 수준의 사용자 정의 처리

때로는, 임곗값보다 높은 모든 수준이 처리기에서 처리되는 표준적인 수준 처리와 약간 다른 것을 하고 싶을 수 있습니다. 이렇게 하려면, 필터를 사용해야 합니다. 다음과 같이 배치하려는 시나리오를 살펴봅시다:

- 심각도가 `INFO`와 `WARNING`인 메시지는 `sys.stdout`으로 보냅니다
- 심각도가 `ERROR` 이상인 메시지는 `sys.stderr`로 보냅니다
- 심각도가 `DEBUG` 이상인 메시지는 파일 `app.log`로 보냅니다

다음 JSON으로 로깅을 구성한다고 가정합시다:

```json
{
    "version": 1,
    "disable_existing_loggers": false,
    "formatters": {
        "simple": {
            "format": "%(levelname)-8s - %(message)s"
        }
    },
    "handlers": {
        "stdout": {
            "class": "logging.StreamHandler",
            "level": "INFO",
            "formatter": "simple",
            "stream": "ext://sys.stdout"
        },
        "stderr": {
            "class": "logging.StreamHandler",
            "level": "ERROR",
            "formatter": "simple",
            "stream": "ext://sys.stderr"
        },
        "file": {
            "class": "logging.FileHandler",
            "formatter": "simple",
            "filename": "app.log",
            "mode": "w"
        }
    },
    "root": {
        "level": "DEBUG",
        "handlers": [
            "stderr",
            "stdout",
            "file"
        ]
    }
}
```

이 구성은 `sys.stdout`이 심각도가 `ERROR` 이상인 메시지도 표시한다는 점을 제외하면, 우리가 원하는 것을 *거의* 수행합니다. 그 메시지들을 제외하려면, stdout 처리기에 필터를 추가하면 됩니다. `formatters`와 `handlers`와 나란히 `filters` 섹션을 추가하여 구성할 수 있습니다:

```json
{
    "filters": {
        "warnings_and_below": {
            "()" : "__main__.filter_maker",
            "level": "WARNING"
        }
    }
}
```

그리고 `stdout` 처리기의 섹션을 변경하여 그것을 추가합니다:

```json
{
    "stdout": {
        "class": "logging.StreamHandler",
        "level": "INFO",
        "formatter": "simple",
        "stream": "ext://sys.stdout",
        "filters": ["warnings_and_below"]
    }
}
```

필터는 그저 함수이므로, 다음과 같이 `filter_maker`(팩토리 함수)를 정의할 수 있습니다:

```python
def filter_maker(level):
    level = getattr(logging, level)

    def filter(record):
        return record.levelno <= level

    return filter
```

이것은 전달된 문자열 인자를 숫자 수준으로 변환하고, 전달된 레코드의 수준이 지정된 수준 이하인 경우에만 `True`를 반환하는 함수를 반환합니다. 이 예제에서는 명령 줄에서 실행하는 테스트 스크립트 `main.py`에 `filter_maker`를 정의했으므로, 그 모듈은 `__main__`이 됩니다 - 그래서 필터 구성에 `__main__.filter_maker`가 있습니다. 다른 모듈에서 정의하면 그것을 변경해야 합니다.

필터를 추가한 상태로, `main.py`를 실행할 수 있습니다. 전체 내용은 다음과 같습니다:

```python
import json
import logging
import logging.config

CONFIG = '''
{
    "version": 1,
    "disable_existing_loggers": false,
    "formatters": {
        "simple": {
            "format": "%(levelname)-8s - %(message)s"
        }
    },
    "filters": {
        "warnings_and_below": {
            "()" : "__main__.filter_maker",
            "level": "WARNING"
        }
    },
    "handlers": {
        "stdout": {
            "class": "logging.StreamHandler",
            "level": "INFO",
            "formatter": "simple",
            "stream": "ext://sys.stdout",
            "filters": ["warnings_and_below"]
        },
        "stderr": {
            "class": "logging.StreamHandler",
            "level": "ERROR",
            "formatter": "simple",
            "stream": "ext://sys.stderr"
        },
        "file": {
            "class": "logging.FileHandler",
            "formatter": "simple",
            "filename": "app.log",
            "mode": "w"
        }
    },
    "root": {
        "level": "DEBUG",
        "handlers": [
            "stderr",
            "stdout",
            "file"
        ]
    }
}
'''

def filter_maker(level):
    level = getattr(logging, level)

    def filter(record):
        return record.levelno <= level

    return filter

logging.config.dictConfig(json.loads(CONFIG))
logging.debug('A DEBUG message')
logging.info('An INFO message')
logging.warning('A WARNING message')
logging.error('An ERROR message')
logging.critical('A CRITICAL message')
```

그리고 다음과 같이 실행한 후에는:

```shell
python main.py 2>stderr.log >stdout.log
```

결과가 예상대로임을 알 수 있습니다:

```shell
$ more *.log
::::::::::::::
app.log
::::::::::::::
DEBUG    - A DEBUG message
INFO     - An INFO message
WARNING  - A WARNING message
ERROR    - An ERROR message
CRITICAL - A CRITICAL message
::::::::::::::
stderr.log
::::::::::::::
ERROR    - An ERROR message
CRITICAL - A CRITICAL message
::::::::::::::
stdout.log
::::::::::::::
INFO     - An INFO message
WARNING  - A WARNING message
```

## 구성 서버 예제

다음은 로깅 구성 서버를 사용하는 모듈의 예입니다:

```python
import logging
import logging.config
import time
import os

# read initial config file
logging.config.fileConfig('logging.conf')

# create and start listener on port 9999
t = logging.config.listen(9999)
t.start()

logger = logging.getLogger('simpleExample')

try:
    # loop through logging calls to see the difference
    # new configurations make, until Ctrl+C is pressed
    while True:
        logger.debug('debug message')
        logger.info('info message')
        logger.warning('warn message')
        logger.error('error message')
        logger.critical('critical message')
        time.sleep(5)
except KeyboardInterrupt:
    # cleanup
    logging.config.stopListening()
    t.join()
```

다음은 파일 이름을 받아서, 그 파일을 새 로깅 구성으로 (이진 인코딩된 길이를 적절하게 앞에 붙여서) 서버로 보내는 스크립트입니다:

```python
#!/usr/bin/env python
import socket, sys, struct

with open(sys.argv[1], 'rb') as f:
    data_to_send = f.read()

HOST = 'localhost'
PORT = 9999
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
print('connecting...')
s.connect((HOST, PORT))
print('sending config...')
s.send(struct.pack('>L', len(data_to_send)))
s.send(data_to_send)
s.close()
print('complete')
```

## 블록 하는 처리기 다루기

때로는 로깅하는 스레드를 블록하지 않고 로깅 처리기가 작업을 수행하도록 해야 합니다. 이는 웹 응용 프로그램에서 흔한 일이지만, 물론 다른 시나리오에서도 일어납니다.

흔히 느린 행동을 보이는 범인은 [`SMTPHandler`](../library/logging.handlers.md#logging.handlers.SMTPHandler "logging.handlers.SMTPHandler") 입니다: 개발자의 통제 밖에 있는 여러 가지 이유로, 전자 우편을 보내는 데 오랜 시간이 걸릴 수 있습니다 (예를 들어, 잘 동작하지 않는 메일 또는 네트워크 인프라). 그러나 거의 모든 네트워크 기반 처리기는 블록 할 수 있습니다. [`SocketHandler`](../library/logging.handlers.md#logging.handlers.SocketHandler "logging.handlers.SocketHandler") 작업도 너무 느린 DNS 질의를 이면에서 수행 할 수 있습니다 (그리고 이 질의는 여러분의 통제 밖에 있는, 파이썬 계층 아래의 소켓 라이브러리 코드 깊숙이 있을 수 있습니다).

한 가지 해결책은 두 부분으로 된 접근법을 사용하는 것입니다. 첫 번째 부분에서는, 성능이 중요한 스레드에서 액세스하는 로거에 [`QueueHandler`](../library/logging.handlers.md#logging.handlers.QueueHandler "logging.handlers.QueueHandler")만 연결합니다. 이 로거들은 단순히 큐에 기록하는데, 큐는 충분히 큰 용량으로 크기를 정하거나 크기에 상한이 없도록 초기화할 수 있습니다. 큐에 쓰는 것은 일반적으로 빠르게 받아들여집니다. 제한된 큐가 가득 차면, `QueueHandler`는 그 레코드로 [`handleError()`](../library/logging.md#logging.Handler.handleError "logging.Handler.handleError")를 호출합니다. 여러분의 코드에 성능이 중요한 스레드가 있는 라이브러리 개발자라면, 여러분의 코드를 사용할 다른 개발자들을 위해 이를 (로거에 `QueueHandlers`만 연결하라는 제안과 함께) 문서화해야 합니다.

해결책의 두 번째 부분은 [`QueueListener`](../library/logging.handlers.md#logging.handlers.QueueListener "logging.handlers.QueueListener")며, 이는 [`QueueHandler`](../library/logging.handlers.md#logging.handlers.QueueHandler "logging.handlers.QueueHandler") 에 상응하여 설계되었습니다. `QueueListener` 는 매우 간단합니다: 큐와 처리기를 넘겨주면 `QueueHandlers` (또는 `LogRecords` 의 다른 소스)에서 보낸 LogRecord를 큐에서 수신하는 내부 스레드를 시작합니다. `LogRecords` 는 큐에서 제거되고 처리를 위해 처리기로 전달됩니다.

별도의 [`QueueListener`](../library/logging.handlers.md#logging.handlers.QueueListener "logging.handlers.QueueListener") 클래스를 사용하면 같은 인스턴스를 사용하여 여러 개의 `QueueHandlers` 를 처리할 수 있다는 장점이 있습니다. 이것은 특별한 이점 없이 처리기당 하나의 스레드를 먹게 되는 기존의 처리기 클래스의 스레드 버전을 만드는 것보다 자원 친화적입니다.

이 두 클래스를 사용하는 예제는 다음과 같습니다 (임포트 생략):

```python
que = queue.Queue(-1)  # no limit on size
queue_handler = QueueHandler(que)
handler = logging.StreamHandler()
listener = QueueListener(que, handler)
root = logging.getLogger()
root.addHandler(queue_handler)
formatter = logging.Formatter('%(threadName)s: %(message)s')
handler.setFormatter(formatter)
listener.start()
# The log output will display the thread which generated
# the event (the main thread) rather than the internal
# thread which monitors the internal queue. This is what
# you want to happen.
root.warning('Look out!')
listener.stop()
```

실행하면, 다음과 같은 결과를 만듭니다:

```text
MainThread: Look out!
```

참고

앞선 논의가 특별히 비동기 코드에 관한 것이 아니라 느린 로깅 처리기에 관한 것이었지만, 비동기 코드에서 로깅할 때 네트워크 처리기와 심지어 파일 처리기도 문제(이벤트 루프 블로킹)를 일으킬 수 있다는 점에 유의해야 합니다. 일부 로깅이 [`asyncio`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 내부에서 수행되기 때문입니다. 응용 프로그램에서 비동기 코드를 조금이라도 사용한다면, 블로킹하는 코드가 `QueueListener` 스레드에서만 실행되도록 로깅에 위의 접근법을 사용하는 것이 가장 좋을 수 있습니다.

버전 3.5에서 변경: 파이썬 3.5 이전 버전에서는, [`QueueListener`](../library/logging.handlers.md#logging.handlers.QueueListener "logging.handlers.QueueListener") 는 항상 큐에서 받은 모든 메시지를 초기화될 때 제공된 모든 처리기로 전달했습니다. (이것은 큐가 채워질 때 수준 필터링이 모두 반대편에서 행해졌다고 가정했기 때문입니다.) 3.5 이후부터, 이 동작은 키워드 인자 `respect_handler_level=True` 를 리스너의 생성자에 전달함으로써 변경될 수 있습니다. 이렇게 할 때, 리스너는 각 메시지의 수준을 처리기의 수준과 비교하여, 적절한 메시지만 처리기에 전달되도록 합니다.

버전 3.14에서 변경: [`QueueListener`](../library/logging.handlers.md#logging.handlers.QueueListener "logging.handlers.QueueListener")는 [`with`](../reference/compound_stmts.md#with) 문을 통해 시작(하고 중지)할 수 있습니다. 예를 들면:

```python
with QueueListener(que, handler) as listener:
    # The queue listener automatically starts
    # when the 'with' block is entered.
    pass
# The queue listener automatically stops once
# the 'with' block is exited.
```

## 네트워크에서 로깅 이벤트 보내고 받기

네트워크를 통해 로깅 이벤트를 보내고, 받는 쪽에서 처리하려고 한다고 합시다. 이렇게 하는 간단한 방법은 [`SocketHandler`](../library/logging.handlers.md#logging.handlers.SocketHandler "logging.handlers.SocketHandler") 인스턴스를 보내는 쪽의 루트 로거에 연결하는 것입니다:

```python
import logging, logging.handlers

rootLogger = logging.getLogger()
rootLogger.setLevel(logging.DEBUG)
socketHandler = logging.handlers.SocketHandler('localhost',
                    logging.handlers.DEFAULT_TCP_LOGGING_PORT)
# don't bother with a formatter, since a socket handler sends the event as
# an unformatted pickle
rootLogger.addHandler(socketHandler)

# Now, we can log to the root logger, or any other logger. First the root...
logging.info('Jackdaws love my big sphinx of quartz.')

# Now, define a couple of other loggers which might represent areas in your
# application:

logger1 = logging.getLogger('myapp.area1')
logger2 = logging.getLogger('myapp.area2')

logger1.debug('Quick zephyrs blow, vexing daft Jim.')
logger1.info('How quickly daft jumping zebras vex.')
logger2.warning('Jail zesty vixen who grabbed pay from quack.')
logger2.error('The five boxing wizards jump quickly.')
```

수신 측에서는 [`socketserver`](../library/socketserver.md#module-socketserver "socketserver: A framework for network servers.") 모듈을 사용하여 수신기를 구성할 수 있습니다. 기본적인 작업 예제는 다음과 같습니다:

```python
import pickle
import logging
import logging.handlers
import socketserver
import struct

class LogRecordStreamHandler(socketserver.StreamRequestHandler):
    """Handler for a streaming logging request.

    This basically logs the record using whatever logging policy is
    configured locally.
    """

    def handle(self):
        """
        Handle multiple requests - each expected to be a 4-byte length,
        followed by the LogRecord in pickle format. Logs the record
        according to whatever policy is configured locally.
        """
        while True:
            chunk = self.connection.recv(4)
            if len(chunk) < 4:
                break
            slen = struct.unpack('>L', chunk)[0]
            chunk = self.connection.recv(slen)
            while len(chunk) < slen:
                chunk = chunk + self.connection.recv(slen - len(chunk))
            obj = self.unPickle(chunk)
            record = logging.makeLogRecord(obj)
            self.handleLogRecord(record)

    def unPickle(self, data):
        return pickle.loads(data)

    def handleLogRecord(self, record):
        # if a name is specified, we use the named logger rather than the one
        # implied by the record.
        if self.server.logname is not None:
            name = self.server.logname
        else:
            name = record.name
        logger = logging.getLogger(name)
        # N.B. EVERY record gets logged. This is because Logger.handle
        # is normally called AFTER logger-level filtering. If you want
        # to do filtering, do it at the client end to save wasting
        # cycles and network bandwidth!
        logger.handle(record)

class LogRecordSocketReceiver(socketserver.ThreadingTCPServer):
    """
    Simple TCP socket-based logging receiver suitable for testing.
    """

    allow_reuse_address = True

    def __init__(self, host='localhost',
                 port=logging.handlers.DEFAULT_TCP_LOGGING_PORT,
                 handler=LogRecordStreamHandler):
        socketserver.ThreadingTCPServer.__init__(self, (host, port), handler)
        self.abort = 0
        self.timeout = 1
        self.logname = None

    def serve_until_stopped(self):
        import select
        abort = 0
        while not abort:
            rd, wr, ex = select.select([self.socket.fileno()],
                                       [], [],
                                       self.timeout)
            if rd:
                self.handle_request()
            abort = self.abort

def main():
    logging.basicConfig(
        format='%(relativeCreated)5d %(name)-15s %(levelname)-8s %(message)s')
    tcpserver = LogRecordSocketReceiver()
    print('About to start TCP server...')
    tcpserver.serve_until_stopped()

if __name__ == '__main__':
    main()
```

먼저 서버를 실행한 다음 클라이언트를 실행합니다. 클라이언트 쪽에서는 콘솔에 아무것도 인쇄되지 않습니다. 서버 측에서 다음과 같은 내용이 보여야 합니다.:

```text
About to start TCP server...
   59 root            INFO     Jackdaws love my big sphinx of quartz.
   59 myapp.area1     DEBUG    Quick zephyrs blow, vexing daft Jim.
   69 myapp.area1     INFO     How quickly daft jumping zebras vex.
   69 myapp.area2     WARNING  Jail zesty vixen who grabbed pay from quack.
   69 myapp.area2     ERROR    The five boxing wizards jump quickly.
```

일부 시나리오에서는 피클에 보안 문제가 있음에 유의하십시오. 이러한 문제가 여러분에게 영향을 준다면, [`makePickle()`](../library/logging.handlers.md#logging.handlers.SocketHandler.makePickle "logging.handlers.SocketHandler.makePickle") 메서드를 재정의하고 거기에 대안을 구현하며, 위의 스크립트도 대체 직렬화를 사용하도록 조정하여 다른 직렬화 방식을 사용할 수 있습니다.

### 프로덕션에서 로깅 소켓 리스너 실행하기

프로덕션에서 로깅 리스너를 실행하려면, [Supervisor](http://supervisord.org/)와 같은 프로세스 관리 도구를 사용해야 할 수도 있습니다. Supervisor를 사용하여 위의 기능을 실행하기 위한 최소한의 파일을 제공하는 [Gist가 여기 있습니다](https://gist.github.com/vsajip/4b227eeec43817465ca835ca66f75e2b). 다음 파일들로 구성됩니다:

| 파일 | 목적 |
| --- | --- |
| `prepare.sh` | 테스트를 위한 환경을 준비하는 Bash 스크립트 |
| `supervisor.conf` | 리스너와 다중 프로세스 웹 응용 프로그램에 대한 항목이 있는 Supervisor 구성 파일 |
| `ensure_app.sh` | 위의 구성으로 Supervisor가 실행되고 있도록 하는 Bash 스크립트 |
| `log_listener.py` | 로그 이벤트를 수신하여 파일에 기록하는 소켓 리스너 프로그램 |
| `main.py` | 리스너에 연결된 소켓을 통해 로깅을 수행하는 간단한 웹 응용 프로그램 |
| `webapp.json` | 웹 응용 프로그램을 위한 JSON 구성 파일 |
| `client.py` | 웹 응용 프로그램을 동작시켜 보는 파이썬 스크립트 |

웹 응용 프로그램은 [Gunicorn](https://gunicorn.org/)을 사용합니다. 이는 요청을 처리하기 위해 여러 작업자 프로세스를 시작하는 인기 있는 웹 응용 프로그램 서버입니다. 이 예제 설정은 작업자들이 서로 충돌하지 않고 같은 로그 파일에 기록할 수 있는 방법을 보여줍니다. 작업자들은 모두 소켓 리스너를 거칩니다.

이 파일들을 테스트하려면, POSIX 환경에서 다음을 수행하십시오:

1. Download ZIP 버튼을 사용하여 [Gist](https://gist.github.com/vsajip/4b227eeec43817465ca835ca66f75e2b)를 ZIP 아카이브로 내려받습니다.
2. 아카이브에서 위의 파일들을 임시 디렉터리에 압축 해제합니다.
3. 임시 디렉터리에서, `bash prepare.sh`를 실행하여 준비합니다. 이렇게 하면 Supervisor 관련 파일과 로그 파일을 담을 `run` 하위 디렉터리와, `bottle`, `gunicorn` 및 `supervisor`가 설치되는 가상 환경을 담을 `venv` 하위 디렉터리가 만들어집니다.
4. `bash ensure_app.sh`를 실행하여 위의 구성으로 Supervisor가 실행되고 있도록 합니다.
5. `venv/bin/python client.py`를 실행하여 웹 응용 프로그램을 동작시키면, 레코드가 로그에 기록됩니다.
6. `run` 하위 디렉터리에 있는 로그 파일을 검사합니다. 패턴 `app.log*`와 일치하는 파일에서 가장 최근의 로그 줄을 볼 수 있을 것입니다. 서로 다른 작업자 프로세스가 비결정적인 방식으로 동시에 처리했으므로, 특정한 순서로 되어 있지는 않을 것입니다.
7. `venv/bin/supervisorctl -c supervisor.conf shutdown`을 실행하여 리스너와 웹 응용 프로그램을 종료할 수 있습니다.

드물지만 구성된 포트가 테스트 환경의 다른 것과 충돌하는 경우에는 구성 파일을 조정해야 할 수도 있습니다.

기본 구성은 포트 9020에서 TCP 소켓을 사용합니다. 다음과 같이 하면 TCP 소켓 대신 유닉스 도메인 소켓을 사용할 수 있습니다:

1. `listener.json`에, 사용하려는 도메인 소켓의 경로를 값으로 하는 `socket` 키를 추가합니다. 이 키가 있으면, 리스너는 TCP 소켓이 아니라 해당 도메인 소켓에서 수신합니다 (`port` 키는 무시됩니다).
2. `webapp.json`에서, `host` 값이 도메인 소켓의 경로가 되도록 소켓 처리기 구성 딕셔너리를 변경하고, `port` 값을 `null`로 설정합니다.

## 로그 출력에 문맥 정보 추가

로깅 호출에 전달된 매개 변수 외에도 로깅 출력에 문맥 정보가 포함되기 원하는 경우가 있습니다. 예를 들어, 네트워크 응용 프로그램에서, (원격 클라이언트의 사용자 이름 또는 IP 주소와 같은) 클라이언트별 정보를 로그에 기록하는 것이 바람직 할 수 있습니다. 이를 달성하기 위해 *extra* 매개 변수를 사용할 수는 있지만, 이러한 방식으로 정보를 전달하는 것이 항상 편리하지는 않습니다. 연결마다 [`Logger`](../library/logging.md#logging.Logger "logging.Logger") 인스턴스를 만들고 싶을지 모르지만, 이러한 인스턴스는 가비지 수집되지 않기 때문에 좋지 않습니다. `Logger` 인스턴스의 수가 응용 프로그램 로깅에 사용하고자 하는 세분성 수준에 의존적일 때 이것이 실제로 문제가 되지는 않지만, `Logger` 인스턴스의 수가 실질적으로 무제한이 되면 관리하기 어려울 수 있습니다.

### 문맥 정보 전달에 LoggerAdapters 사용하기

로깅 이벤트 정보와 함께 출력되는 문맥 정보를 전달하는 쉬운 방법은 [`LoggerAdapter`](../library/logging.md#logging.LoggerAdapter "logging.LoggerAdapter") 클래스를 사용하는 것입니다. 이 클래스는 [`Logger`](../library/logging.md#logging.Logger "logging.Logger")처럼 보이도록 설계되어 있어서, [`debug()`](../library/logging.md#logging.debug "logging.debug"), [`info()`](../library/logging.md#logging.info "logging.info"), [`warning()`](../library/logging.md#logging.warning "logging.warning"), [`error()`](../library/logging.md#logging.error "logging.error"), [`exception()`](../library/logging.md#logging.exception "logging.exception"), [`critical()`](../library/logging.md#logging.critical "logging.critical") 및 [`log()`](../library/logging.md#logging.log "logging.log")를 호출할 수 있습니다. 이 메서드들은 `Logger` 에 있는 것과 똑같은 서명을 가지므로, 두 형의 인스턴스를 같은 의미로 사용할 수 있습니다.

[`LoggerAdapter`](../library/logging.md#logging.LoggerAdapter "logging.LoggerAdapter") 의 인스턴스를 생성할 때, [`Logger`](../library/logging.md#logging.Logger "logging.Logger") 인스턴스와 문맥 정보가 포함된 딕셔너리류 객체를 전달합니다. `LoggerAdapter` 의 인스턴스에서 로깅 메서드 중 하나를 호출하면, 생성자에 전달된 하위 `Logger` 인스턴스에 호출을 위임하고, 이 호출에 문맥 정보를 전달하도록 배치합니다. 다음은 `LoggerAdapter` 코드에서 발췌한 내용입니다:

```python
def debug(self, msg, /, *args, **kwargs):
    """
    Delegate a debug call to the underlying logger, after adding
    contextual information from this adapter instance.
    """
    msg, kwargs = self.process(msg, kwargs)
    self.logger.debug(msg, *args, **kwargs)
```

[`LoggerAdapter`](../library/logging.md#logging.LoggerAdapter "logging.LoggerAdapter") 의 [`process()`](../library/logging.md#logging.LoggerAdapter.process "logging.LoggerAdapter.process") 메서드는 문맥 정보가 로그 출력에 추가되는 곳입니다. 로깅 호출의 메시지 및 키워드 인자를 받아서, 하부 로거에 대한 호출에서 사용될 (대체로) 수정된 버전을 돌려줍니다. 이 메서드의 기본 구현은 메시지는 그대로 두고, 키워드 인자에 생성자로 전달된 딕셔너리류 객체를 값으로 갖는 ‘extra’ 키를 삽입합니다. 물론, 어댑터에 대한 호출에서 ‘extra’ 키워드 인자를 전달한 경우 자동으로 덮어씁니다.

‘extra’를 사용하는 장점은, 딕셔너리류 객체에 들어있는 값이 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 인스턴스의 __dict__에 병합되어, 키에 대해 알고 있는 [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter") 인스턴스로 사용자 정의된 문자열을 사용할 수 있게 된다는 것입니다. 다른 방법이 필요한 경우, 가령 메시지 문자열의 앞이나 뒤에 문맥 정보를 덧붙이려는 경우, [`LoggerAdapter`](../library/logging.md#logging.LoggerAdapter "logging.LoggerAdapter") 의 서브 클래스를 만들고, 필요한 작업을 수행하기 위해 [`process()`](../library/logging.md#logging.LoggerAdapter.process "logging.LoggerAdapter.process") 를 재정의해야 합니다. 다음은 간단한 예제입니다:

```python
class CustomAdapter(logging.LoggerAdapter):
    """
    This example adapter expects the passed in dict-like object to have a
    'connid' key, whose value in brackets is prepended to the log message.
    """
    def process(self, msg, kwargs):
        return '[%s] %s' % (self.extra['connid'], msg), kwargs
```

이런 식으로 사용할 수 있습니다:

```python
logger = logging.getLogger(__name__)
adapter = CustomAdapter(logger, {'connid': some_conn_id})
```

그러면 어댑터에 로그 하는 모든 이벤트는 로그 메시지 앞에 `some_conn_id` 값이 붙습니다.

#### 딕셔너리 이외의 객체를 사용하여 문맥 정보 전달하기

실제 딕셔너리를 [`LoggerAdapter`](../library/logging.md#logging.LoggerAdapter "logging.LoggerAdapter") 에 전달할 필요는 없습니다 - 로깅에 딕셔너리처럼 보일 수 있도록, `__getitem__` 과 `__iter__` 를 구현하는 클래스의 인스턴스를 전달할 수 있습니다. 값을 동적으로 생성하려는 경우 (반면에 딕셔너리에 들어있는 값은 바뀌지 않습니다) 유용합니다.

### 문맥 정보 전달에 필터 사용하기

사용자 정의 [`Filter`](../library/logging.md#logging.Filter "logging.Filter")를 사용하여 로그 출력에 문맥 정보를 추가할 수도 있습니다. `Filter` 인스턴스는 전달된 `LogRecords` 를 수정할 수 있는데, 어트리뷰트를 추가해서 적절한 포맷 문자열이나 필요하다면 사용자 정의 [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter")를 사용해서 출력되도록 할 수 있습니다.

예를 들어 웹 응용 프로그램에서, 처리 중인 요청(또는 적어도 그것의 흥미로운 부분)을 스레드 로컬 ([`threading.local`](../library/threading.md#threading.local "threading.local")) 변수에 저장한 다음, `Filter` 에서 액세스해서, 요청에서 온 정보를 - 원격 IP 주소와 원격 사용자의 사용자 이름이라고 합시다 - 위의 `LoggerAdapter` 예제에서와같이 어트리뷰트 이름 ‘ip’와 ‘user’를 사용하여 `LogRecord` 에 추가할 수 있습니다. 이 경우 같은 포맷 문자열을 사용하여 위에 표시된 것과 비슷한 출력을 얻을 수 있습니다. 다음은 스크립트 예입니다:

```python
import logging
from random import choice

class ContextFilter(logging.Filter):
    """
    This is a filter which injects contextual information into the log.

    Rather than use actual contextual information, we just use random
    data in this demo.
    """

    USERS = ['jim', 'fred', 'sheila']
    IPS = ['123.231.231.123', '127.0.0.1', '192.168.0.1']

    def filter(self, record):

        record.ip = choice(ContextFilter.IPS)
        record.user = choice(ContextFilter.USERS)
        return True

if __name__ == '__main__':
    levels = (logging.DEBUG, logging.INFO, logging.WARNING, logging.ERROR, logging.CRITICAL)
    logging.basicConfig(level=logging.DEBUG,
                        format='%(asctime)-15s %(name)-5s %(levelname)-8s IP: %(ip)-15s User: %(user)-8s %(message)s')
    a1 = logging.getLogger('a.b.c')
    a2 = logging.getLogger('d.e.f')

    f = ContextFilter()
    a1.addFilter(f)
    a2.addFilter(f)
    a1.debug('A debug message')
    a1.info('An info message with %s', 'some parameters')
    for x in range(10):
        lvl = choice(levels)
        lvlname = logging.getLevelName(lvl)
        a2.log(lvl, 'A message at %s level with %d %s', lvlname, 2, 'parameters')
```

실행하면 다음과 같은 결과가 나옵니다:

```text
2010-09-06 22:38:15,292 a.b.c DEBUG    IP: 123.231.231.123 User: fred     A debug message
2010-09-06 22:38:15,300 a.b.c INFO     IP: 192.168.0.1     User: sheila   An info message with some parameters
2010-09-06 22:38:15,300 d.e.f CRITICAL IP: 127.0.0.1       User: sheila   A message at CRITICAL level with 2 parameters
2010-09-06 22:38:15,300 d.e.f ERROR    IP: 127.0.0.1       User: jim      A message at ERROR level with 2 parameters
2010-09-06 22:38:15,300 d.e.f DEBUG    IP: 127.0.0.1       User: sheila   A message at DEBUG level with 2 parameters
2010-09-06 22:38:15,300 d.e.f ERROR    IP: 123.231.231.123 User: fred     A message at ERROR level with 2 parameters
2010-09-06 22:38:15,300 d.e.f CRITICAL IP: 192.168.0.1     User: jim      A message at CRITICAL level with 2 parameters
2010-09-06 22:38:15,300 d.e.f CRITICAL IP: 127.0.0.1       User: sheila   A message at CRITICAL level with 2 parameters
2010-09-06 22:38:15,300 d.e.f DEBUG    IP: 192.168.0.1     User: jim      A message at DEBUG level with 2 parameters
2010-09-06 22:38:15,301 d.e.f ERROR    IP: 127.0.0.1       User: sheila   A message at ERROR level with 2 parameters
2010-09-06 22:38:15,301 d.e.f DEBUG    IP: 123.231.231.123 User: fred     A message at DEBUG level with 2 parameters
2010-09-06 22:38:15,301 d.e.f INFO     IP: 123.231.231.123 User: fred     A message at INFO level with 2 parameters
```

## `contextvars`의 사용

파이썬 3.7부터, [`contextvars`](../library/contextvars.md#module-contextvars "contextvars: Context Variables") 모듈은 [`threading`](../library/threading.md#module-threading "threading: Thread-based parallelism.")과 [`asyncio`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 처리 요구 모두에 작동하는 컨텍스트 로컬 저장소를 제공해왔습니다. 따라서 이러한 유형의 저장소는 일반적으로 스레드 로컬보다 바람직할 수 있습니다. 다음 예제는 다중 스레드 환경에서, 가령 웹 응용 프로그램이 처리하는 요청 어트리뷰트와 같은 문맥 정보로 로그를 채우는 방법을 보여줍니다.

설명을 위해, 서로 독립적이지만 같은 파이썬 프로세스에서 실행되고 공통 라이브러리를 사용하는 서로 다른 웹 응용 프로그램들이 있다고 합시다. 라이브러리(와 다른 요청 처리 코드)의 모든 로깅 메시지가 적절한 응용 프로그램의 로그 파일로 보내지고, 클라이언트 IP, HTTP 요청 메서드 및 클라이언트 사용자 이름과 같은 추가 문맥 정보가 로그에 포함되도록 하면서, 어떻게 이들 각 응용 프로그램이 자신만의 로그를 가질 수 있을까요?

라이브러리를 다음 코드로 시뮬레이션할 수 있다고 가정합시다:

```python
# webapplib.py
import logging
import time

logger = logging.getLogger(__name__)

def useful():
    # Just a representative event logged from the library
    logger.debug('Hello from webapplib!')
    # Just sleep for a bit so other threads get to run
    time.sleep(0.01)
```

두 개의 간단한 클래스 `Request`와 `WebApp`을 사용하여 여러 웹 응용 프로그램을 시뮬레이션할 수 있습니다. 이들은 실제 스레드 웹 응용 프로그램이 작동하는 방식을 시뮬레이션합니다 - 각 요청은 스레드가 처리합니다:

```python
# main.py
import argparse
from contextvars import ContextVar
import logging
import os
from random import choice
import threading
import webapplib

logger = logging.getLogger(__name__)
root = logging.getLogger()
root.setLevel(logging.DEBUG)

class Request:
    """
    A simple dummy request class which just holds dummy HTTP request method,
    client IP address and client username
    """
    def __init__(self, method, ip, user):
        self.method = method
        self.ip = ip
        self.user = user

# A dummy set of requests which will be used in the simulation - we'll just pick
# from this list randomly. Note that all GET requests are from 192.168.2.XXX
# addresses, whereas POST requests are from 192.168.3.XXX addresses. Three users
# are represented in the sample requests.

REQUESTS = [
    Request('GET', '192.168.2.20', 'jim'),
    Request('POST', '192.168.3.20', 'fred'),
    Request('GET', '192.168.2.21', 'sheila'),
    Request('POST', '192.168.3.21', 'jim'),
    Request('GET', '192.168.2.22', 'fred'),
    Request('POST', '192.168.3.22', 'sheila'),
]

# Note that the format string includes references to request context information
# such as HTTP method, client IP and username

formatter = logging.Formatter('%(threadName)-11s %(appName)s %(name)-9s %(user)-6s %(ip)s %(method)-4s %(message)s')

# Create our context variables. These will be filled at the start of request
# processing, and used in the logging that happens during that processing

ctx_request = ContextVar('request')
ctx_appname = ContextVar('appname')

class InjectingFilter(logging.Filter):
    """
    A filter which injects context-specific information into logs and ensures
    that only information for a specific webapp is included in its log
    """
    def __init__(self, app):
        self.app = app

    def filter(self, record):
        request = ctx_request.get()
        record.method = request.method
        record.ip = request.ip
        record.user = request.user
        record.appName = appName = ctx_appname.get()
        return appName == self.app.name

class WebApp:
    """
    A dummy web application class which has its own handler and filter for a
    webapp-specific log.
    """
    def __init__(self, name):
        self.name = name
        handler = logging.FileHandler(name + '.log', 'w')
        f = InjectingFilter(self)
        handler.setFormatter(formatter)
        handler.addFilter(f)
        root.addHandler(handler)
        self.num_requests = 0

    def process_request(self, request):
        """
        This is the dummy method for processing a request. It's called on a
        different thread for every request. We store the context information into
        the context vars before doing anything else.
        """
        ctx_request.set(request)
        ctx_appname.set(self.name)
        self.num_requests += 1
        logger.debug('Request processing started')
        webapplib.useful()
        logger.debug('Request processing finished')

def main():
    fn = os.path.splitext(os.path.basename(__file__))[0]
    adhf = argparse.ArgumentDefaultsHelpFormatter
    ap = argparse.ArgumentParser(formatter_class=adhf, prog=fn,
                                 description='Simulate a couple of web '
                                             'applications handling some '
                                             'requests, showing how request '
                                             'context can be used to '
                                             'populate logs')
    aa = ap.add_argument
    aa('--count', '-c', type=int, default=100, help='How many requests to simulate')
    options = ap.parse_args()

    # Create the dummy webapps and put them in a list which we can use to select
    # from randomly
    app1 = WebApp('app1')
    app2 = WebApp('app2')
    apps = [app1, app2]
    threads = []
    # Add a common handler which will capture all events
    handler = logging.FileHandler('app.log', 'w')
    handler.setFormatter(formatter)
    root.addHandler(handler)

    # Generate calls to process requests
    for i in range(options.count):
        try:
            # Pick an app at random and a request for it to process
            app = choice(apps)
            request = choice(REQUESTS)
            # Process the request in its own thread
            t = threading.Thread(target=app.process_request, args=(request,))
            threads.append(t)
            t.start()
        except KeyboardInterrupt:
            break

    # Wait for the threads to terminate
    for t in threads:
        t.join()

    for app in apps:
        print('%s processed %s requests' % (app.name, app.num_requests))

if __name__ == '__main__':
    main()
```

위의 코드를 실행하면, 대략 요청의 절반이 `app1.log`에 들어가고 나머지는 `app2.log`에 들어가며, 모든 요청이 `app.log`에 로깅되는 것을 볼 수 있을 것입니다. 웹앱별 로그는 해당 웹앱에 대한 로그 항목만 포함하며, 요청 정보는 로그에 일관되게 표시됩니다 (즉, 각 더미 요청의 정보는 항상 하나의 로그 줄에 함께 나타납니다). 이는 다음 셸 출력에서 볼 수 있습니다:

```shell
~/logging-contextual-webapp$ python main.py
app1 processed 51 requests
app2 processed 49 requests
~/logging-contextual-webapp$ wc -l *.log
  153 app1.log
  147 app2.log
  300 app.log
  600 total
~/logging-contextual-webapp$ head -3 app1.log
Thread-3 (process_request) app1 __main__  jim    192.168.3.21 POST Request processing started
Thread-3 (process_request) app1 webapplib jim    192.168.3.21 POST Hello from webapplib!
Thread-5 (process_request) app1 __main__  jim    192.168.3.21 POST Request processing started
~/logging-contextual-webapp$ head -3 app2.log
Thread-1 (process_request) app2 __main__  sheila 192.168.2.21 GET  Request processing started
Thread-1 (process_request) app2 webapplib sheila 192.168.2.21 GET  Hello from webapplib!
Thread-2 (process_request) app2 __main__  jim    192.168.2.20 GET  Request processing started
~/logging-contextual-webapp$ head app.log
Thread-1 (process_request) app2 __main__  sheila 192.168.2.21 GET  Request processing started
Thread-1 (process_request) app2 webapplib sheila 192.168.2.21 GET  Hello from webapplib!
Thread-2 (process_request) app2 __main__  jim    192.168.2.20 GET  Request processing started
Thread-3 (process_request) app1 __main__  jim    192.168.3.21 POST Request processing started
Thread-2 (process_request) app2 webapplib jim    192.168.2.20 GET  Hello from webapplib!
Thread-3 (process_request) app1 webapplib jim    192.168.3.21 POST Hello from webapplib!
Thread-4 (process_request) app2 __main__  fred   192.168.2.22 GET  Request processing started
Thread-5 (process_request) app1 __main__  jim    192.168.3.21 POST Request processing started
Thread-4 (process_request) app2 webapplib fred   192.168.2.22 GET  Hello from webapplib!
Thread-6 (process_request) app1 __main__  jim    192.168.3.21 POST Request processing started
~/logging-contextual-webapp$ grep app1 app1.log | wc -l
153
~/logging-contextual-webapp$ grep app2 app2.log | wc -l
147
~/logging-contextual-webapp$ grep app1 app.log | wc -l
153
~/logging-contextual-webapp$ grep app2 app.log | wc -l
147
```

## 처리기에서 문맥 정보 추가하기

각 [`Handler`](../library/logging.md#logging.Handler "logging.Handler")는 자신만의 필터 체인을 가지고 있습니다. 다른 처리기로 누출하지 않으면서 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord")에 문맥 정보를 추가하려면, 다음 스크립트에서 볼 수 있듯이, 제자리에서 수정하는 대신 새로운 `LogRecord`를 반환하는 필터를 사용할 수 있습니다:

```python
import copy
import logging

def filter(record: logging.LogRecord):
    record = copy.copy(record)
    record.user = 'jim'
    return record

if __name__ == '__main__':
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)
    handler = logging.StreamHandler()
    formatter = logging.Formatter('%(message)s from %(user)-8s')
    handler.setFormatter(formatter)
    handler.addFilter(filter)
    logger.addHandler(handler)

    logger.info('A log message')
```

## 여러 프로세스에서 단일 파일에 로깅 하기

logging 이 스레드-안전하고, 단일 프로세스의 여러 스레드에서 단일 파일로 로깅 하는 것이 *지원되지만*, 파이썬에서 여러 프로세스가 단일 파일에 액세스하는 것을 직렬화하는 표준적인 방법이 없으므로, *여러 프로세스*에서 단일 파일로 로깅 하는 것은 지원되지 *않습니다*. 여러 프로세스에서 하나의 파일에 로그 해야 하는 경우, 이 작업을 수행하는 한 가지 방법은 모든 프로세스가 로그를 [`SocketHandler`](../library/logging.handlers.md#logging.handlers.SocketHandler "logging.handlers.SocketHandler") 에 기록하고, 소켓에서 읽어서 파일로 로그 하는 소켓 서버를 구현하는 별도의 프로세스를 사용하는 것입니다. (원한다면, 기존 프로세스 중 하나에서 한 스레드가 이 기능을 전담하도록 할 수 있습니다.) [이 섹션](#network-logging)에서 이 접근법을 더 자세하게 설명하고, 여러분의 응용 프로그램에 적용하기 위한 출발점으로 사용할 수 있는 작동하는 소켓 수신기를 제공합니다.

여러분의 프로세스들에서 파일에 대한 액세스를 직렬화하기 위해 [`multiprocessing`](../library/multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.") 모듈의 [`Lock`](../library/multiprocessing.md#multiprocessing.Lock "multiprocessing.Lock") 클래스를 사용하는 처리기를 직접 작성할 수도 있습니다. 표준 라이브러리의 [`FileHandler`](../library/logging.handlers.md#logging.FileHandler "logging.FileHandler")와 서브 클래스들은 `multiprocessing`을 사용하지 않습니다.

또는, `Queue` 와 [`QueueHandler`](../library/logging.handlers.md#logging.handlers.QueueHandler "logging.handlers.QueueHandler") 를 사용하여, 모든 로깅 이벤트를 다중 프로세스 응용 프로그램의 프로세스 중 하나에 보낼 수 있습니다. 다음 예제 스크립트는 이렇게 하는 방법을 보여줍니다; 예제에서 별도의 리스너 프로세스가 다른 프로세스가 보낸 이벤트를 수신하고 자체 로깅 구성에 따라 이벤트를 기록합니다. 이 예제가 한 가지 방법만을 보여 주지만 (예를 들어, 별도의 리스너 프로세스 대신 리스너 스레드를 사용할 수도 있습니다 – 구현은 비슷할 것입니다), 리스너와 응용 프로그램의 다른 프로세스가 완전히 다른 로깅 구성을 사용하도록 허용하고, 여러분 자신의 특별한 요구 사항을 충족하는 코드의 기초로 사용할 수 있습니다:

```python
# You'll need these imports in your own code
import logging
import logging.handlers
import multiprocessing

# Next two import lines for this demo only
from random import choice, random
import time

#
# Because you'll want to define the logging configurations for listener and workers, the
# listener and worker process functions take a configurer parameter which is a callable
# for configuring logging for that process. These functions are also passed the queue,
# which they use for communication.
#
# In practice, you can configure the listener however you want, but note that in this
# simple example, the listener does not apply level or filter logic to received records.
# In practice, you would probably want to do this logic in the worker processes, to avoid
# sending events which would be filtered out between processes.
#
# The size of the rotated files is made small so you can see the results easily.
def listener_configurer():
    root = logging.getLogger()
    h = logging.handlers.RotatingFileHandler('mptest.log', 'a', 300, 10)
    f = logging.Formatter('%(asctime)s %(processName)-10s %(name)s %(levelname)-8s %(message)s')
    h.setFormatter(f)
    root.addHandler(h)

# This is the listener process top-level loop: wait for logging events
# (LogRecords)on the queue and handle them, quit when you get a None for a
# LogRecord.
def listener_process(queue, configurer):
    configurer()
    while True:
        try:
            record = queue.get()
            if record is None:  # We send this as a sentinel to tell the listener to quit.
                break
            logger = logging.getLogger(record.name)
            logger.handle(record)  # No level or filter logic applied - just do it!
        except Exception:
            import sys, traceback
            print('Whoops! Problem:', file=sys.stderr)
            traceback.print_exc(file=sys.stderr)

# Arrays used for random selections in this demo

LEVELS = [logging.DEBUG, logging.INFO, logging.WARNING,
          logging.ERROR, logging.CRITICAL]

LOGGERS = ['a.b.c', 'd.e.f']

MESSAGES = [
    'Random message #1',
    'Random message #2',
    'Random message #3',
]

# The worker configuration is done at the start of the worker process run.
# Note that on Windows you can't rely on fork semantics, so each process
# will run the logging configuration code when it starts.
def worker_configurer(queue):
    h = logging.handlers.QueueHandler(queue)  # Just the one handler needed
    root = logging.getLogger()
    root.addHandler(h)
    # send all messages, for demo; no other level or filter logic applied.
    root.setLevel(logging.DEBUG)

# This is the worker process top-level loop, which just logs ten events with
# random intervening delays before terminating.
# The print messages are just so you know it's doing something!
def worker_process(queue, configurer):
    configurer(queue)
    name = multiprocessing.current_process().name
    print('Worker started: %s' % name)
    for i in range(10):
        time.sleep(random())
        logger = logging.getLogger(choice(LOGGERS))
        level = choice(LEVELS)
        message = choice(MESSAGES)
        logger.log(level, message)
    print('Worker finished: %s' % name)

# Here's where the demo gets orchestrated. Create the queue, create and start
# the listener, create ten workers and start them, wait for them to finish,
# then send a None to the queue to tell the listener to finish.
def main():
    queue = multiprocessing.Queue(-1)
    listener = multiprocessing.Process(target=listener_process,
                                       args=(queue, listener_configurer))
    listener.start()
    workers = []
    for i in range(10):
        worker = multiprocessing.Process(target=worker_process,
                                         args=(queue, worker_configurer))
        workers.append(worker)
        worker.start()
    for w in workers:
        w.join()
    queue.put_nowait(None)
    listener.join()

if __name__ == '__main__':
    main()
```

위의 스크립트 변형은 로깅을 메인 프로세스의 별도의 스레드에서 유지합니다:

```python
import logging
import logging.config
import logging.handlers
from multiprocessing import Process, Queue
import random
import threading
import time

def logger_thread(q):
    while True:
        record = q.get()
        if record is None:
            break
        logger = logging.getLogger(record.name)
        logger.handle(record)

def worker_process(q):
    qh = logging.handlers.QueueHandler(q)
    root = logging.getLogger()
    root.setLevel(logging.DEBUG)
    root.addHandler(qh)
    levels = [logging.DEBUG, logging.INFO, logging.WARNING, logging.ERROR,
              logging.CRITICAL]
    loggers = ['foo', 'foo.bar', 'foo.bar.baz',
               'spam', 'spam.ham', 'spam.ham.eggs']
    for i in range(100):
        lvl = random.choice(levels)
        logger = logging.getLogger(random.choice(loggers))
        logger.log(lvl, 'Message no. %d', i)

if __name__ == '__main__':
    q = Queue()
    d = {
        'version': 1,
        'formatters': {
            'detailed': {
                'class': 'logging.Formatter',
                'format': '%(asctime)s %(name)-15s %(levelname)-8s %(processName)-10s %(message)s'
            }
        },
        'handlers': {
            'console': {
                'class': 'logging.StreamHandler',
                'level': 'INFO',
            },
            'file': {
                'class': 'logging.FileHandler',
                'filename': 'mplog.log',
                'mode': 'w',
                'formatter': 'detailed',
            },
            'foofile': {
                'class': 'logging.FileHandler',
                'filename': 'mplog-foo.log',
                'mode': 'w',
                'formatter': 'detailed',
            },
            'errors': {
                'class': 'logging.FileHandler',
                'filename': 'mplog-errors.log',
                'mode': 'w',
                'level': 'ERROR',
                'formatter': 'detailed',
            },
        },
        'loggers': {
            'foo': {
                'handlers': ['foofile']
            }
        },
        'root': {
            'level': 'DEBUG',
            'handlers': ['console', 'file', 'errors']
        },
    }
    workers = []
    for i in range(5):
        wp = Process(target=worker_process, name='worker %d' % (i + 1), args=(q,))
        workers.append(wp)
        wp.start()
    logging.config.dictConfig(d)
    lp = threading.Thread(target=logger_thread, args=(q,))
    lp.start()
    # At this point, the main process could do some useful work of its own
    # Once it's done that, it can wait for the workers to terminate...
    for wp in workers:
        wp.join()
    # And now tell the logging thread to finish up, too
    q.put(None)
    lp.join()
```

이 변형은 특정 로거에 대한 구성을 적용하는 방법을 보여줍니다 - 예를 들어, `foo` 로거는 `foo` 서브 시스템의 모든 이벤트를 `mplog-foo.log` 파일에 저장하는 특별한 처리기를 갖고 있습니다. 이것은 메인 프로세스의 로깅 시스템이 ( 로깅 이벤트가 작업자 프로세스에서 만들어졌다 하더라도) 메시지를 적절한 대상으로 전달하는 데 사용됩니다.

### concurrent.futures.ProcessPoolExecutor 사용하기

[`concurrent.futures.ProcessPoolExecutor`](../library/concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")를 사용하여 작업자 프로세스를 시작하려면, 약간 다른 방법으로 큐를 만들어야 합니다.

```python
queue = multiprocessing.Queue(-1)
```

대신에, 다음을 사용해야 합니다

```python
queue = multiprocessing.Manager().Queue(-1)  # 위의 예제에서도 작동합니다
```

그런 다음 작업자 생성을:

```python
workers = []
for i in range(10):
    worker = multiprocessing.Process(target=worker_process,
                                     args=(queue, worker_configurer))
    workers.append(worker)
    worker.start()
for w in workers:
    w.join()
```

에서 다음과 같이 대체할 수 있습니다 (먼저 [`concurrent.futures`](../library/concurrent.futures.md#module-concurrent.futures "concurrent.futures: Execute computations concurrently using threads or processes.")를 임포트 하는 것을 기억하십시오):

```python
with concurrent.futures.ProcessPoolExecutor(max_workers=10) as executor:
    for i in range(10):
        executor.submit(worker_process, queue, worker_configurer)
```

### Gunicorn과 uWSGI를 사용하여 웹 응용 프로그램 배포하기

[Gunicorn](https://gunicorn.org/)이나 [uWSGI](https://uwsgi-docs.readthedocs.io/en/latest/)(또는 비슷한 것)를 사용하여 웹 응용 프로그램을 배포하면, 클라이언트 요청을 처리하기 위해 여러 작업자 프로세스가 만들어집니다. 이러한 환경에서는, 웹 응용 프로그램에서 파일 기반 처리기를 직접 만들지 마십시오. 대신, [`SocketHandler`](../library/logging.handlers.md#logging.handlers.SocketHandler "logging.handlers.SocketHandler")를 사용하여 웹 응용 프로그램에서 별도 프로세스에 있는 리스너로 로깅하십시오. 이는 Supervisor와 같은 프로세스 관리 도구를 사용하여 설정할 수 있습니다 - 자세한 내용은 [프로덕션에서 로깅 소켓 리스너 실행하기](#running-a-logging-socket-listener-in-production)를 참조하세요.

## 파일 회전 사용하기

때로는 로그 파일이 특정 크기까지 커지도록 한 다음, 새 파일을 열고 거기에 로깅하고 싶을 수 있습니다. 이러한 파일을 특정 개수만큼 유지하고, 그만큼의 파일이 만들어지면, 파일의 개수와 파일의 크기가 모두 제한되도록 파일을 회전시키고 싶을 수 있습니다. 이 사용 패턴을 위해, logging 패키지는 [`RotatingFileHandler`](../library/logging.handlers.md#logging.handlers.RotatingFileHandler "logging.handlers.RotatingFileHandler")를 제공합니다:

```python
import glob
import logging
import logging.handlers

LOG_FILENAME = 'logging_rotatingfile_example.out'

# Set up a specific logger with our desired output level
my_logger = logging.getLogger('MyLogger')
my_logger.setLevel(logging.DEBUG)

# Add the log message handler to the logger
handler = logging.handlers.RotatingFileHandler(
              LOG_FILENAME, maxBytes=20, backupCount=5)

my_logger.addHandler(handler)

# Log some messages
for i in range(20):
    my_logger.debug('i = %d' % i)

# See what files are created
logfiles = glob.glob('%s*' % LOG_FILENAME)

for filename in logfiles:
    print(filename)
```

결과는 6개의 파일이어야 하고, 각기 응용 프로그램에 대한 로그 기록의 일부입니다:

```text
logging_rotatingfile_example.out
logging_rotatingfile_example.out.1
logging_rotatingfile_example.out.2
logging_rotatingfile_example.out.3
logging_rotatingfile_example.out.4
logging_rotatingfile_example.out.5
```

가장 최신 파일은 항상 `logging_rotatingfile_example.out`이며, 크기 제한에 도달할 때마다 접미사 `.1`이 붙은 이름으로 바뀝니다. 이렇게 하기 전에, 가장 오래된 백업(`.5`)이 있으면 삭제되고 나머지 백업의 이름이 바뀝니다 (`.4`는 `.5`가 되고, 등등).

분명, 이 예제는 로그 길이를 극단적으로 작게 설정합니다. *maxBytes* 를 적절한 값으로 설정하고 싶을 겁니다.

## 대체 포매팅 스타일 사용하기

logging이 파이썬 표준 라이브러리에 추가되었을 때, 가변 내용으로 메시지를 포맷하는 유일한 방법은 %-포매팅 방법을 사용하는 것이었습니다. 그 이후로, 파이썬은 두 개의 새로운 포매팅 접근법을 얻었습니다: [`string.Template`](../library/string.md#string.Template "string.Template")(파이썬 2.4에 추가됨)과 [`str.format()`](../builtins/stdtypes.md#str.format "str.format")(파이썬 2.6에 추가됨).

로깅은 (3.2부터) 이 두 가지 추가 포매팅 스타일에 대해 개선된 지원을 제공합니다. [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter") 클래스는 `style` 이라는 추가적인 키워드 매개 변수를 취하도록 개선되었습니다. 기본값은 `'%'` 이지만, 다른 두 가지 포매팅 스타일에 해당하는 `'{'` 및 `'$'` 를 사용할 수 있습니다. (여러분이 기대하듯이) 이전 버전과의 호환성은 기본적으로 유지되지만, style 매개변수를 명시적으로 지정하면 [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 또는 [`string.Template`](../library/string.md#string.Template "string.Template") 과 함께 작동하는 포맷 문자열을 지정할 수 있습니다. 다음은 가능성을 보여주기 위한 예제 콘솔 세션입니다:

```pycon
>>> import logging
>>> root = logging.getLogger()
>>> root.setLevel(logging.DEBUG)
>>> handler = logging.StreamHandler()
>>> bf = logging.Formatter('{asctime} {name} {levelname:8s} {message}',
...                        style='{')
>>> handler.setFormatter(bf)
>>> root.addHandler(handler)
>>> logger = logging.getLogger('foo.bar')
>>> logger.debug('This is a DEBUG message')
2010-10-28 15:11:55,341 foo.bar DEBUG    This is a DEBUG message
>>> logger.critical('This is a CRITICAL message')
2010-10-28 15:12:11,526 foo.bar CRITICAL This is a CRITICAL message
>>> df = logging.Formatter('$asctime $name ${levelname} $message',
...                        style='$')
>>> handler.setFormatter(df)
>>> logger.debug('This is a DEBUG message')
2010-10-28 15:13:06,924 foo.bar DEBUG This is a DEBUG message
>>> logger.critical('This is a CRITICAL message')
2010-10-28 15:13:11,494 foo.bar CRITICAL This is a CRITICAL message
>>>
```

로그로 최종 출력하기 위해 로깅 메시지를 포매팅하는 것은 개별 로깅 메시지가 구성되는 방식과 완전히 별개입니다. 개별 메시지에는 다음과 같이 %-포매팅을 사용할 수 있습니다:

```python
>>> logger.error('This is an%s %s %s', 'other,', 'ERROR,', 'message')
2010-10-28 15:19:29,833 foo.bar ERROR This is another, ERROR, message
>>>
```

로깅 호출(`logger.debug()`, `logger.info()` 등)은 실제 로깅 메시지 자체를 위해서는 위치 매개 변수만을 취하고, 키워드 매개 변수는 실제 로깅 호출을 어떻게 다뤄야 하는지를 지정하는 옵션을 결정하는 용도로만 사용됩니다 (예를 들어, 트레이스백 정보를 로그 해야 할지를 가리키는 `exc_info` 키워드 매개 변수나 로그에 추가되는 문맥 정보를 나타내는 `extra` 키워드 매개 변수). 그래서 여러분은 [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 또는 [`string.Template`](../library/string.md#string.Template "string.Template") 문법을 사용하여 직접 로깅 호출을 할 수 없습니다, 내부적으로 logging 패키지가 %-포매팅을 사용하여 포맷 문자열과 변수 인자를 병합하기 때문입니다. 이전 버전과의 호환성을 유지하는 동안은 이 상황이 바뀌지 않을 것입니다. 기존 코드에 있는 모든 로깅 호출이 %-포맷 문자열을 사용하기 때문입니다.

그러나 {}- 및 $- 포매팅을 사용하여 개별 로그 메시지를 구성하는 방법이 있습니다. 메시지의 경우, 메시지 포맷 문자열로 임의의 객체를 사용할 수 있으며, logging 패키지는 실제 형식 문자열을 얻기 위해 그 객체에 대해 `str()` 을 호출한다는 것을 상기하십시오. 다음 두 가지 클래스를 고려하십시오:

```python
class BraceMessage:
    def __init__(self, fmt, /, *args, **kwargs):
        self.fmt = fmt
        self.args = args
        self.kwargs = kwargs

    def __str__(self):
        return self.fmt.format(*self.args, **self.kwargs)

class DollarMessage:
    def __init__(self, fmt, /, **kwargs):
        self.fmt = fmt
        self.kwargs = kwargs

    def __str__(self):
        from string import Template
        return Template(self.fmt).substitute(**self.kwargs)
```

이 중 하나를 포맷 문자열 대신 사용하면, {}- 또는 $-포매팅을 사용하여 포맷된 로그 출력의 “%(message)s”, “{message}” 또는 “$message” 자리에 나타나는 실제 “message” 부분을 만들 수 있습니다. 어떤 것을 로그 하고 싶을 때마다 클래스 이름을 사용하는 것은 다소 꼴사납지만, __(두 개의 밑줄 —- [`gettext.gettext()`](../library/gettext.md#gettext.gettext "gettext.gettext") 나 그 형제들의 동의어/별칭으로 사용되는 _ 과 혼동하지 마세요)와 같은 별칭을 사용하면 꽤 쓸만합니다.

위의 클래스가 파이썬에 포함되어 있지는 않지만, 아주 쉽게 여러분의 코드에 복사하여 붙여넣을 수 있습니다. 다음과 같이 사용될 수 있습니다 (`wherever` 라는 모듈에서 선언되었다고 가정합니다):

```pycon
>>> from wherever import BraceMessage as __
>>> print(__('Message with {0} {name}', 2, name='placeholders'))
Message with 2 placeholders
>>> class Point: pass
...
>>> p = Point()
>>> p.x = 0.5
>>> p.y = 0.5
>>> print(__('Message with coordinates: ({point.x:.2f}, {point.y:.2f})',
...       point=p))
Message with coordinates: (0.50, 0.50)
>>> from wherever import DollarMessage as __
>>> print(__('Message with $num $what', num=2, what='placeholders'))
Message with 2 placeholders
>>>
```

위의 예제는 `print()` 를 사용하여 포매팅이 어떻게 작동하는지 보여주고 있지만, 물론 이 접근법으로 실제 로깅 할 때는 `logger.debug()` 나 그와 유사한 것을 사용해야 합니다.

한 가지 주목할 점은 이 접근법으로 인해 성능이 크게 떨어지지 않는다는 것입니다: 실제 포매팅은 로깅 호출을 할 때가 아니라, 로깅된 메시지가 실제로 처리기에 의해 로그로 출력되려고 할 때 (그리고 그럴 경우에만) 일어납니다. 따라서 여러분이 실수할 수 있는 유일하게 약간 특이한 점은 괄호가 포맷 문자열만이 아니라 포맷 문자열과 인자를 둘러싼다는 것입니다. 이는 __ 표기법이 `XXXMessage` 클래스 중 하나의 생성자 호출에 대한 편의 문법일 뿐이기 때문입니다.

원한다면, [`LoggerAdapter`](../library/logging.md#logging.LoggerAdapter "logging.LoggerAdapter") 를 사용하여 다음 예제와 같이 위와 유사한 효과를 얻을 수 있습니다:

```python
import logging

class Message:
    def __init__(self, fmt, args):
        self.fmt = fmt
        self.args = args

    def __str__(self):
        return self.fmt.format(*self.args)

class StyleAdapter(logging.LoggerAdapter):
    def log(self, level, msg, /, *args, stacklevel=1, **kwargs):
        if self.isEnabledFor(level):
            msg, kwargs = self.process(msg, kwargs)
            self.logger.log(level, Message(msg, args), **kwargs,
                            stacklevel=stacklevel+1)

logger = StyleAdapter(logging.getLogger(__name__))

def main():
    logger.debug('Hello, {}', 'world!')

if __name__ == '__main__':
    logging.basicConfig(level=logging.DEBUG)
    main()
```

위의 스크립트는 파이썬 3.8 이상에서 실행할 때 메시지 `Hello, world!`를 로깅해야 합니다.

## 사용자 정의 `LogRecord`

모든 로깅 이벤트는 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 인스턴스로 표현됩니다. 이벤트가 로그 되고 로거 수준에 의해 필터링 되지 않으면, `LogRecord` 가 생성되고 이벤트에 대한 정보로 채워진 다음 해당 로거(와 그 조상들, 계층 상위로의 전파가 비활성화된 지점의 로거까지)의 처리기로 전달됩니다. 파이썬 3.2 이전에는, 이 생성이 일어나는 곳이 두 곳밖에 없었습니다:

- [`Logger.makeRecord()`](../library/logging.md#logging.Logger.makeRecord "logging.Logger.makeRecord"), 이벤트 로깅의 일반적인 프로세스에서 호출됩니다. 인스턴스를 생성하기 위해 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 를 직접 호출합니다.
- [`makeLogRecord()`](../library/logging.md#logging.makeLogRecord "logging.makeLogRecord"). LogRecord에 추가할 어트리뷰트가 포함된 딕셔너리로 호출됩니다. 이는 일반적으로 적절한 딕셔너리가 네트워크를 통해 수신되었을 때 호출됩니다 (예를 들어 [`SocketHandler`](../library/logging.handlers.md#logging.handlers.SocketHandler "logging.handlers.SocketHandler")를 통해 피클 형식으로, 또는 [`HTTPHandler`](../library/logging.handlers.md#logging.handlers.HTTPHandler "logging.handlers.HTTPHandler")를 통해 URL 인코딩된 데이터로).

이것은 보통 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 로 특별한 것을 할 필요가 있다면, 다음 중 하나를 해야 한다는 것을 의미합니다.

- [`Logger.makeRecord()`](../library/logging.md#logging.Logger.makeRecord "logging.Logger.makeRecord") 를 재정의하는 자신만의 [`Logger`](../library/logging.md#logging.Logger "logging.Logger") 서브 클래스를 만들고, 관심 있는 로거의 인스턴스가 만들어지기 전에 [`setLoggerClass()`](../library/logging.md#logging.setLoggerClass "logging.setLoggerClass") 를 사용하여 설정하십시오.
- 로거나 처리기에 [`Filter`](../library/logging.md#logging.Filter "logging.Filter")를 추가해서 [`filter()`](../library/logging.md#logging.Filter.filter "logging.Filter.filter") 메서드가 호출될 때 필요한 특별한 조작을 하십시오.

첫 번째 접근법은 여러 라이브러리가 서로 다른 일을 하고 싶어 하는 시나리오에서는 다루기 힘들 것입니다. 각자 자신의 [`Logger`](../library/logging.md#logging.Logger "logging.Logger") 서브 클래스를 설정하려고 시도할 것이고, 마지막 것이 이기게 될 것입니다.

두 번째 접근법은 많은 경우에 합리적으로 잘 작동하지만, [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 의 특별한 서브 클래스를 사용할 수는 없습니다. 라이브러리 개발자는 로거에 적절한 필터를 설정할 수 있지만, 새로운 로거를 도입할 때마다 이를 수행해야 한다는 것을 기억해야 합니다. 이를 고려하지 않는다면 새 패키지나 모듈을 추가하고 모듈 수준에서 단순히 다음과 같이 합니다:

```python
logger = logging.getLogger(__name__)
```

모듈 수준에서). 아마도 생각할 것이 하나 더 늘어나는 셈일 것입니다.

파이썬 3.2 이상에서는, [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 생성이 사용자가 지정할 수 있는 팩토리를 통해 수행됩니다. 팩토리는 [`setLogRecordFactory()`](../library/logging.md#logging.setLogRecordFactory "logging.setLogRecordFactory") 로 설정할 수 있고, [`getLogRecordFactory()`](../library/logging.md#logging.getLogRecordFactory "logging.getLogRecordFactory") 로 조회할 수 있는 콜러블입니다. 팩토리는 `LogRecord` 생성자와 같은 서명으로 호출되고, 기본 설정은 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 입니다.

이 방법을 사용하면 사용자 정의 팩토리가 LogRecord 생성의 모든 측면을 제어 할 수 있습니다. 예를 들어, 서브 클래스를 반환하거나, 다음과 같은 방법으로 생성된 레코드에 어트리뷰트를 추가 할 수 있습니다:

```python
old_factory = logging.getLogRecordFactory()

def record_factory(*args, **kwargs):
    record = old_factory(*args, **kwargs)
    record.custom_attribute = 0xdecafbad
    return record

logging.setLogRecordFactory(record_factory)
```

이 패턴은 서로 다른 라이브러리가 팩토리를 체인으로 연결할 수 있도록 하며, 서로의 어트리뷰트를 덮어쓰거나 의도하지 않게 표준으로 제공된 어트리뷰트를 덮어쓰지 않는 한, 놀랄 일은 없어야 합니다. 그러나 체인의 각 고리는 모든 로깅 작업에 실행시간 오버헤드를 추가하므로, [`Filter`](../library/logging.md#logging.Filter "logging.Filter")를 사용해서 원하는 결과를 얻을 수 없을 때만 이 기법을 사용해야 합니다.

## QueueHandler와 QueueListener 서브 클래싱하기 - ZeroMQ 예제

### `QueueHandler` 서브 클래싱하기

[`QueueHandler`](../library/logging.handlers.md#logging.handlers.QueueHandler "logging.handlers.QueueHandler") 서브 클래스를 사용하여 다른 유형의 큐에 메시지를 보낼 수 있습니다, 예를 들어 ZeroMQ ‘publish’ 소켓. 아래 예제에서, 소켓은 별도로 생성되어 처리기로 (‘queue’로) 전달됩니다:

```python
import zmq   # using pyzmq, the Python binding for ZeroMQ
import json  # for serializing records portably

ctx = zmq.Context()
sock = zmq.Socket(ctx, zmq.PUB)  # or zmq.PUSH, or other suitable value
sock.bind('tcp://*:5556')        # or wherever

class ZeroMQSocketHandler(QueueHandler):
    def enqueue(self, record):
        self.queue.send_json(record.__dict__)

handler = ZeroMQSocketHandler(sock)
```

물론 구성하는 다른 방법이 있습니다. 예를 들어 처리기가 소켓을 만드는데 필요한 데이터를 전달하는 것입니다:

```python
class ZeroMQSocketHandler(QueueHandler):
    def __init__(self, uri, socktype=zmq.PUB, ctx=None):
        self.ctx = ctx or zmq.Context()
        socket = zmq.Socket(self.ctx, socktype)
        socket.bind(uri)
        super().__init__(socket)

    def enqueue(self, record):
        self.queue.send_json(record.__dict__)

    def close(self):
        self.queue.close()
```

### `QueueListener` 서브 클래싱하기

다른 유형의 큐에서 메시지를 받기 위해 [`QueueListener`](../library/logging.handlers.md#logging.handlers.QueueListener "logging.handlers.QueueListener") 의 서브 클래스를 만들 수도 있습니다, 예를 들어 ZeroMQ ‘subscribe’ 소켓. 다음은 그 예입니다:

```python
class ZeroMQSocketListener(QueueListener):
    def __init__(self, uri, /, *handlers, ctx=None, **kwargs):
        self.ctx = ctx or zmq.Context()
        socket = zmq.Socket(self.ctx, zmq.SUB)
        socket.setsockopt_string(zmq.SUBSCRIBE, '')  # subscribe to everything
        socket.connect(uri)
        super().__init__(socket, *handlers, **kwargs)

    def dequeue(self, block):
        msg = self.queue.recv_json(flags=0 if block else zmq.NOBLOCK)
        return logging.makeLogRecord(msg)
```

## QueueHandler와 QueueListener 서브 클래싱하기 - `pynng` 예제

위 섹션과 비슷한 방식으로, ZeroMQ의 정신적 후계자로 알려진 [NNG](https://nng.nanomsg.org/)에 대한 파이썬 바인딩인 [pynng](https://pypi.org/project/pynng/)를 사용하여 리스너와 처리기를 구현할 수 있습니다. 다음 조각들이 이를 보여줍니다. `pynng`가 설치된 환경에서 테스트할 수 있습니다. 변화를 주기 위해, 리스너를 먼저 제시합니다.

### `QueueListener` 서브 클래싱하기

```python
# listener.py
import json
import logging
import logging.handlers

import pynng

DEFAULT_ADDR = "tcp://localhost:13232"

interrupted = False

class NNGSocketListener(logging.handlers.QueueListener):

    def __init__(self, uri, /, *handlers, **kwargs):
        # Have a timeout for interruptibility, and open a
        # subscriber socket
        socket = pynng.Sub0(listen=uri, recv_timeout=500)
        # The b'' subscription matches all topics
        topics = kwargs.pop('topics', None) or b''
        socket.subscribe(topics)
        # We treat the socket as a queue
        super().__init__(socket, *handlers, **kwargs)

    def dequeue(self, block):
        data = None
        # Keep looping while not interrupted and no data received over the
        # socket
        while not interrupted:
            try:
                data = self.queue.recv(block=block)
                break
            except pynng.Timeout:
                pass
            except pynng.Closed:  # sometimes happens when you hit Ctrl-C
                break
        if data is None:
            return None
        # Get the logging event sent from a publisher
        event = json.loads(data.decode('utf-8'))
        return logging.makeLogRecord(event)

    def enqueue_sentinel(self):
        # Not used in this implementation, as the socket isn't really a
        # queue
        pass

logging.getLogger('pynng').propagate = False
listener = NNGSocketListener(DEFAULT_ADDR, logging.StreamHandler(), topics=b'')
listener.start()
print('Press Ctrl-C to stop.')
try:
    while True:
        pass
except KeyboardInterrupt:
    interrupted = True
finally:
    listener.stop()
```

### `QueueHandler` 서브 클래싱하기

```python
# sender.py
import json
import logging
import logging.handlers
import time
import random

import pynng

DEFAULT_ADDR = "tcp://localhost:13232"

class NNGSocketHandler(logging.handlers.QueueHandler):

    def __init__(self, uri):
        socket = pynng.Pub0(dial=uri, send_timeout=500)
        super().__init__(socket)

    def enqueue(self, record):
        # Send the record as UTF-8 encoded JSON
        d = dict(record.__dict__)
        data = json.dumps(d)
        self.queue.send(data.encode('utf-8'))

    def close(self):
        self.queue.close()

logging.getLogger('pynng').propagate = False
handler = NNGSocketHandler(DEFAULT_ADDR)
# Make sure the process ID is in the output
logging.basicConfig(level=logging.DEBUG,
                    handlers=[logging.StreamHandler(), handler],
                    format='%(levelname)-8s %(name)10s %(process)6s %(message)s')
levels = (logging.DEBUG, logging.INFO, logging.WARNING, logging.ERROR,
          logging.CRITICAL)
logger_names = ('myapp', 'myapp.lib1', 'myapp.lib2')
msgno = 1
while True:
    # Just randomly select some loggers and levels and log away
    level = random.choice(levels)
    logger = logging.getLogger(random.choice(logger_names))
    logger.log(level, 'Message no. %5d' % msgno)
    msgno += 1
    delay = random.random() * 2 + 0.5
    time.sleep(delay)
```

위의 두 조각을 별도의 명령 셸에서 실행할 수 있습니다. 한 셸에서 리스너를 실행하고 두 개의 별도 셸에서 송신자를 실행하면, 다음과 같은 내용을 볼 수 있을 것입니다. 첫 번째 송신자 셸에서는:

```console
$ python sender.py
DEBUG         myapp    613 Message no.     1
WARNING  myapp.lib2    613 Message no.     2
CRITICAL myapp.lib2    613 Message no.     3
WARNING  myapp.lib2    613 Message no.     4
CRITICAL myapp.lib1    613 Message no.     5
DEBUG         myapp    613 Message no.     6
CRITICAL myapp.lib1    613 Message no.     7
INFO     myapp.lib1    613 Message no.     8
(and so on)
```

두 번째 송신자 셸에서는:

```console
$ python sender.py
INFO     myapp.lib2    657 Message no.     1
CRITICAL myapp.lib2    657 Message no.     2
CRITICAL      myapp    657 Message no.     3
CRITICAL myapp.lib1    657 Message no.     4
INFO     myapp.lib1    657 Message no.     5
WARNING  myapp.lib2    657 Message no.     6
CRITICAL      myapp    657 Message no.     7
DEBUG    myapp.lib1    657 Message no.     8
(and so on)
```

리스너 셸에서는:

```console
$ python listener.py
Press Ctrl-C to stop.
DEBUG         myapp    613 Message no.     1
WARNING  myapp.lib2    613 Message no.     2
INFO     myapp.lib2    657 Message no.     1
CRITICAL myapp.lib2    613 Message no.     3
CRITICAL myapp.lib2    657 Message no.     2
CRITICAL      myapp    657 Message no.     3
WARNING  myapp.lib2    613 Message no.     4
CRITICAL myapp.lib1    613 Message no.     5
CRITICAL myapp.lib1    657 Message no.     4
INFO     myapp.lib1    657 Message no.     5
DEBUG         myapp    613 Message no.     6
WARNING  myapp.lib2    657 Message no.     6
CRITICAL      myapp    657 Message no.     7
CRITICAL myapp.lib1    613 Message no.     7
INFO     myapp.lib1    613 Message no.     8
DEBUG    myapp.lib1    657 Message no.     8
(and so on)
```

보시다시피, 두 송신자 프로세스의 로깅이 리스너의 출력에 섞여 있습니다.

## 딕셔너리 기반 구성의 예

다음은 로깅 구성 딕셔너리의 예입니다 - [장고 프로젝트 설명서](https://docs.djangoproject.com/en/stable/topics/logging/#configuring-logging) 에서 가져왔습니다. 이 딕셔너리를 [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig") 로 전달하여 구성을 적용합니다:

```python
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
    },
    'filters': {
        'special': {
            '()': 'project.logging.SpecialFilter',
            'foo': 'bar',
        },
    },
    'handlers': {
        'console': {
            'level': 'INFO',
            'class': 'logging.StreamHandler',
            'formatter': 'simple',
        },
        'mail_admins': {
            'level': 'ERROR',
            'class': 'django.utils.log.AdminEmailHandler',
            'filters': ['special']
        }
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'propagate': True,
        },
        'django.request': {
            'handlers': ['mail_admins'],
            'level': 'ERROR',
            'propagate': False,
        },
        'myproject.custom': {
            'handlers': ['console', 'mail_admins'],
            'level': 'INFO',
            'filters': ['special']
        }
    }
}
```

이 구성에 대한 더 자세한 정보는 장고 설명서의 [관련 섹션](https://docs.djangoproject.com/en/stable/topics/logging/#configuring-logging) 을 참조하세요.

## rotator와 namer를 사용해서 로그 회전 처리하기

namer와 rotator를 정의하는 방법의 예가 로그 파일의 gzip 압축을 보여주는 다음의 실행 가능한 스크립트에 나와 있습니다:

```python
import gzip
import logging
import logging.handlers
import os
import shutil

def namer(name):
    return name + ".gz"

def rotator(source, dest):
    with open(source, 'rb') as f_in:
        with gzip.open(dest, 'wb') as f_out:
            shutil.copyfileobj(f_in, f_out)
    os.remove(source)

rh = logging.handlers.RotatingFileHandler('rotated.log', maxBytes=128, backupCount=5)
rh.rotator = rotator
rh.namer = namer

root = logging.getLogger()
root.setLevel(logging.INFO)
root.addHandler(rh)
f = logging.Formatter('%(asctime)s %(message)s')
rh.setFormatter(f)
for i in range(1000):
    root.info(f'Message no. {i + 1}')
```

이것을 실행한 후에는, 여섯 개의 새로운 파일을 볼 수 있으며, 그중 다섯 개는 압축되어 있습니다:

```shell-session
$ ls rotated.log*
rotated.log       rotated.log.2.gz  rotated.log.4.gz
rotated.log.1.gz  rotated.log.3.gz  rotated.log.5.gz
$ zcat rotated.log.1.gz
2023-01-20 02:28:17,767 Message no. 996
2023-01-20 02:28:17,767 Message no. 997
2023-01-20 02:28:17,767 Message no. 998
```

## 좀 더 정교한 multiprocessing 예제

다음 동작하는 예제에서는 구성 파일을 사용하여 로깅을 multiprocessing과 함께 사용하는 방법을 보여줍니다. 구성은 매우 간단하지만, 실제 multiprocessing 시나리오에서 더 복잡한 구성을 구현할 수 있음을 예시합니다.

이 예에서, 주 프로세스는 리스너 프로세스와 몇 개의 작업자 프로세스를 생성합니다. 주 프로세스, 리스너 및 작업자를 위한 세 가지 구성이 있습니다 (모든 작업자는 같은 구성을 공유합니다). 주 프로세스에서의 로깅, 작업자가 QueueHandler에 로그 하는 방법, 그리고 리스너가 QueueListener 및 더욱 복잡한 로깅 구성을 구현하고 큐를 통해 수신한 이벤트를 구성에서 지정된 처리기로 전달하도록 배치하는 는 방법을 볼 수 있습니다. 이러한 구성은 설명을 위한 것이지만, 이 예제를 여러분 자신의 시나리오에 적용할 수 있어야 합니다.

스크립트는 다음과 같습니다 - 독스트링과 주석이 어떻게 작동하는지 잘 설명하기를 바랍니다:

```python
import logging
import logging.config
import logging.handlers
from multiprocessing import Process, Queue, Event, current_process
from multiprocessing import get_start_method
import random
import time

class MyHandler:
    """
    A simple handler for logging events. It runs in the listener process and
    dispatches events to loggers based on the name in the received record,
    which then get dispatched, by the logging system, to the handlers
    configured for those loggers.
    """

    def handle(self, record):
        if record.name == "root":
            logger = logging.getLogger()
        else:
            logger = logging.getLogger(record.name)

        if logger.isEnabledFor(record.levelno):
            # The process name is transformed just to show that it's the listener
            # doing the logging to files and console
            record.processName = '%s (for %s)' % (current_process().name, record.processName)
            logger.handle(record)

def listener_process(q, stop_event, config):
    """
    This could be done in the main process, but is just done in a separate
    process for illustrative purposes.

    This initialises logging according to the specified configuration,
    starts the listener and waits for the main process to signal completion
    via the event. The listener is then stopped, and the process exits.
    """
    logging.config.dictConfig(config)
    listener = logging.handlers.QueueListener(q, MyHandler())
    listener.start()
    if get_start_method() == 'fork':
        # dictConfig disables the setup logger inherited from the parent.
        logger = logging.getLogger('setup')
        logger.critical('Should not appear, because of disabled logger ...')
    stop_event.wait()
    listener.stop()

def worker_process(config):
    """
    A number of these are spawned for the purpose of illustration. In
    practice, they could be a heterogeneous bunch of processes rather than
    ones which are identical to each other.

    This initialises logging according to the specified configuration,
    and logs a hundred messages with random levels to randomly selected
    loggers.

    A small sleep is added to allow other processes a chance to run. This
    is not strictly needed, but it mixes the output from the different
    processes a bit more than if it's left out.
    """
    logging.config.dictConfig(config)
    levels = [logging.DEBUG, logging.INFO, logging.WARNING, logging.ERROR,
              logging.CRITICAL]
    loggers = ['foo', 'foo.bar', 'foo.bar.baz',
               'spam', 'spam.ham', 'spam.ham.eggs']
    if get_start_method() == 'fork':
        # dictConfig disables the setup logger inherited from the parent.
        logger = logging.getLogger('setup')
        logger.critical('Should not appear, because of disabled logger ...')
    for i in range(100):
        lvl = random.choice(levels)
        logger = logging.getLogger(random.choice(loggers))
        logger.log(lvl, 'Message no. %d', i)
        time.sleep(0.01)

def main():
    q = Queue()
    # The main process gets a simple configuration which prints to the console.
    config_initial = {
        'version': 1,
        'handlers': {
            'console': {
                'class': 'logging.StreamHandler',
                'level': 'INFO'
            }
        },
        'root': {
            'handlers': ['console'],
            'level': 'DEBUG'
        }
    }
    # The worker process configuration is just a QueueHandler attached to the
    # root logger, which allows all messages to be sent to the queue.
    # Disable the parent's "setup" logger if it was inherited via fork.
    config_worker = {
        'version': 1,
        'disable_existing_loggers': True,
        'handlers': {
            'queue': {
                'class': 'logging.handlers.QueueHandler',
                'queue': q
            }
        },
        'root': {
            'handlers': ['queue'],
            'level': 'DEBUG'
        }
    }
    # The listener process configuration shows that the full flexibility of
    # logging configuration is available to dispatch events to handlers however
    # you want.
    # Disable the parent's "setup" logger if it was inherited via fork.
    config_listener = {
        'version': 1,
        'disable_existing_loggers': True,
        'formatters': {
            'detailed': {
                'class': 'logging.Formatter',
                'format': '%(asctime)s %(name)-15s %(levelname)-8s %(processName)-10s %(message)s'
            },
            'simple': {
                'class': 'logging.Formatter',
                'format': '%(name)-15s %(levelname)-8s %(processName)-10s %(message)s'
            }
        },
        'handlers': {
            'console': {
                'class': 'logging.StreamHandler',
                'formatter': 'simple',
                'level': 'INFO'
            },
            'file': {
                'class': 'logging.FileHandler',
                'filename': 'mplog.log',
                'mode': 'w',
                'formatter': 'detailed'
            },
            'foofile': {
                'class': 'logging.FileHandler',
                'filename': 'mplog-foo.log',
                'mode': 'w',
                'formatter': 'detailed'
            },
            'errors': {
                'class': 'logging.FileHandler',
                'filename': 'mplog-errors.log',
                'mode': 'w',
                'formatter': 'detailed',
                'level': 'ERROR'
            }
        },
        'loggers': {
            'foo': {
                'handlers': ['foofile']
            }
        },
        'root': {
            'handlers': ['console', 'file', 'errors'],
            'level': 'DEBUG'
        }
    }
    # Log some initial events, just to show that logging in the parent works
    # normally.
    logging.config.dictConfig(config_initial)
    logger = logging.getLogger('setup')
    logger.info('About to create workers ...')
    workers = []
    for i in range(5):
        wp = Process(target=worker_process, name='worker %d' % (i + 1),
                     args=(config_worker,))
        workers.append(wp)
        wp.start()
        logger.info('Started worker: %s', wp.name)
    logger.info('About to create listener ...')
    stop_event = Event()
    lp = Process(target=listener_process, name='listener',
                 args=(q, stop_event, config_listener))
    lp.start()
    logger.info('Started listener')
    # We now hang around for the workers to finish their work.
    for wp in workers:
        wp.join()
    # Workers all done, listening can now stop.
    # Logging in the parent still works normally.
    logger.info('Telling listener to stop ...')
    stop_event.set()
    lp.join()
    logger.info('All done.')

if __name__ == '__main__':
    main()
```

## SysLogHandler로 전송된 메시지에 BOM 삽입하기

[**RFC 5424**](https://datatracker.ietf.org/doc/html/rfc5424.html) 는 유니코드 메시지가 다음 구조를 갖는 바이트들로 syslog 데몬에 전송되어야 함을 요구합니다: 선택적인 순수 ASCII 구성 요소, 그 뒤를 이어 UTF-8 바이트 순서 표식 (BOM), 그 뒤를 이어 UTF-8으로 인코딩된 유니코드. ([**이 규격의 관련 절**](https://datatracker.ietf.org/doc/html/rfc5424.html#section-6) 을 참조하십시오.)

파이썬 3.1에서, BOM을 메시지에 삽입하는 코드가 [`SysLogHandler`](../library/logging.handlers.md#logging.handlers.SysLogHandler "logging.handlers.SysLogHandler") 에 추가되었지만, 유감스럽게도, BOM이 메시지의 시작 부분에 나타나서 그 앞에 순수 ASCII 구성 요소를 허락하지 않도록 잘못 구현되었습니다.

이 동작이 잘못됨에 따라, 잘못된 BOM 삽입 코드가 파이썬 3.2.4 이상에서 제거되었습니다. 그러나, 올바른 코드로 대체되지는 않았고, BOM을 포함하고, 그 앞에 순수 ASCII 시퀀스, 그 뒤에 UTF-8으로 인코딩된 임의의 유니코드로 구성된 [**RFC 5424**](https://datatracker.ietf.org/doc/html/rfc5424.html)-호환 메시지를 생성하려는 경우 다음과 같이 해야 합니다:

1. [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter") 인스턴스를 [`SysLogHandler`](../library/logging.handlers.md#logging.handlers.SysLogHandler "logging.handlers.SysLogHandler") 인스턴스에 다음과 같은 포맷 문자열과 함께 첨부하십시오:

   ```python
   'ASCII section\ufeffUnicode section'
   ```

   유니코드 코드 포인트 U+FEFF는, UTF-8을 사용하여 인코딩될 때, UTF-8 BOM으로 인코딩됩니다 – 바이트열 `b'\xef\xbb\xbf'`.
2. ASCII section을 원하는 자리 표시기로 바꾸십시오. 그러나 치환 후 나타나는 데이터가 항상 ASCII임미 보장되어야 합니다 (그렇게 되면, UTF-8 인코딩 이후에는 변경되지 않은 채로 유지됩니다).
3. Unidcode section을 원하는 자리 표시기로 바꾸십시오; 치환 후 나타나는 데이터에 ASCII 범위를 벗어나는 문자가 포함되어 있어도 괜찮습니다 – UTF-8을 사용하여 인코딩됩니다.

포맷된 된 메시지는 `SysLogHandler` 에 의해 UTF-8 인코딩을 사용하여 인코딩*됩니다*. 위의 규칙을 따르는 경우, [**RFC 5424**](https://datatracker.ietf.org/doc/html/rfc5424.html)-호환 메시지를 생성할 수 있어야 합니다. 그렇지 않으면, logging이 불평하지 않을 수도 있지만, 메시지가 RFC 5424와 호환되지 않고 syslog 데몬이 불평 할 수 있습니다.

## 구조적 로깅 구현

대부분의 로깅 메시지는 사람이 읽을 수 있도록 만들어졌기 때문에 쉽게 기계에서 파싱 할 수 없지만, 프로그램에서 (복잡한 정규식을 사용하지 않고도) 구문 분석할 수 *있는* 구조화된 포맷으로 메시지를 출력하려는 상황이 있을 수 있습니다. 이것은 logging 패키지를 사용하여 쉽게 달성 할 수 있습니다. 이것이 달성될 수 있는 여러 가지 방법이 있지만, 다음은 JSON을 사용하여 기계가 파싱할 수 있는 방식으로 이벤트를 직렬화하는 간단한 접근법입니다:

```python
import json
import logging

class StructuredMessage:
    def __init__(self, message, /, **kwargs):
        self.message = message
        self.kwargs = kwargs

    def __str__(self):
        return '%s >>> %s' % (self.message, json.dumps(self.kwargs))

_ = StructuredMessage   # optional, to improve readability

logging.basicConfig(level=logging.INFO, format='%(message)s')
logging.info(_('message 1', foo='bar', bar='baz', num=123, fnum=123.456))
```

위의 스크립트가 실행되면 다음과 같이 인쇄됩니다:

```text
message 1 >>> {"fnum": 123.456, "num": 123, "bar": "baz", "foo": "bar"}
```

항목의 순서는 사용된 파이썬 버전에 따라 다를 수 있습니다.

좀 더 특별한 처리가 필요한 경우, 다음 예제와 같이 사용자 정의 JSON 인코더를 사용할 수 있습니다:

```python
import json
import logging

class Encoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, set):
            return tuple(o)
        elif isinstance(o, str):
            return o.encode('unicode_escape').decode('ascii')
        return super().default(o)

class StructuredMessage:
    def __init__(self, message, /, **kwargs):
        self.message = message
        self.kwargs = kwargs

    def __str__(self):
        s = Encoder().encode(self.kwargs)
        return '%s >>> %s' % (self.message, s)

_ = StructuredMessage   # optional, to improve readability

def main():
    logging.basicConfig(level=logging.INFO, format='%(message)s')
    logging.info(_('message 1', set_value={1, 2, 3}, snowman='\u2603'))

if __name__ == '__main__':
    main()
```

위의 스크립트를 실행하면 다음과 같이 인쇄합니다:

```text
message 1 >>> {"snowman": "\u2603", "set_value": [1, 2, 3]}
```

항목의 순서는 사용된 파이썬 버전에 따라 다를 수 있습니다.

## [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig")로 처리기를 사용자 정의하기

특정 상황에서 로깅 처리기를 사용자 정의하고 싶을 때가 있고, [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig")를 사용하고 있다면 서브 클래스를 만들지 않고도 이 작업을 수행 할 수 있습니다. 예를 들어, 로그 파일의 소유권을 설정하고 싶다고 합시다. POSIX에서, [`shutil.chown()`](../library/shutil.md#shutil.chown "shutil.chown") 을 사용하면 쉽게 할 수 있지만, 표준 라이브러리의 파일 처리기는 내장된 지원을 제공하지 않습니다. 다음과 같은 일반 함수를 사용하여 처리기 생성을 사용자 정의 할 수 있습니다:

```python
def owned_file_handler(filename, mode='a', encoding=None, owner=None):
    if owner:
        if not os.path.exists(filename):
            open(filename, 'a').close()
        shutil.chown(filename, *owner)
    return logging.FileHandler(filename, mode, encoding)
```

그런 다음, [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig") 에 전달되는 로깅 구성에서, 이 함수를 호출하여 로깅 처리기를 생성하도록 지정할 수 있습니다:

```python
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'default': {
            'format': '%(asctime)s %(levelname)s %(name)s %(message)s'
        },
    },
    'handlers': {
        'file':{
            # The values below are popped from this dictionary and
            # used to create the handler, set the handler's level and
            # its formatter.
            '()': owned_file_handler,
            'level':'DEBUG',
            'formatter': 'default',
            # The values below are passed to the handler creator callable
            # as keyword arguments.
            'owner': ['pulse', 'pulse'],
            'filename': 'chowntest.log',
            'mode': 'w',
            'encoding': 'utf-8',
        },
    },
    'root': {
        'handlers': ['file'],
        'level': 'DEBUG',
    },
}
```

이 예제에서는 단지 예를 들기 위해 `pulse` 라는 사용자와 그룹을 사용하여 소유권을 설정합니다. 작동하는 스크립트 `chowntest.py` 로 정리하면:

```python
import logging, logging.config, os, shutil

def owned_file_handler(filename, mode='a', encoding=None, owner=None):
    if owner:
        if not os.path.exists(filename):
            open(filename, 'a').close()
        shutil.chown(filename, *owner)
    return logging.FileHandler(filename, mode, encoding)

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'default': {
            'format': '%(asctime)s %(levelname)s %(name)s %(message)s'
        },
    },
    'handlers': {
        'file':{
            # The values below are popped from this dictionary and
            # used to create the handler, set the handler's level and
            # its formatter.
            '()': owned_file_handler,
            'level':'DEBUG',
            'formatter': 'default',
            # The values below are passed to the handler creator callable
            # as keyword arguments.
            'owner': ['pulse', 'pulse'],
            'filename': 'chowntest.log',
            'mode': 'w',
            'encoding': 'utf-8',
        },
    },
    'root': {
        'handlers': ['file'],
        'level': 'DEBUG',
    },
}

logging.config.dictConfig(LOGGING)
logger = logging.getLogger('mylogger')
logger.debug('A debug message')
```

이것을 실행하기 위해서는, 아마도 `root` 로 실행해야 할 것입니다:

```shell-session
$ sudo python3.3 chowntest.py
$ cat chowntest.log
2013-11-05 09:34:51,128 DEBUG mylogger A debug message
$ ls -l chowntest.log
-rw-r--r-- 1 pulse pulse 55 2013-11-05 09:34 chowntest.log
```

이 예제는 [`shutil.chown()`](../library/shutil.md#shutil.chown "shutil.chown") 이 등장한 파이썬 3.3을 사용합니다. 이 접근법은 [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig")를 지원하는 모든 파이썬 버전에서 작동합니다 - 파이썬 2.7, 3.2 이상. 3.3 이전 버전의 경우, (예를 들어) [`os.chown()`](../library/os.md#os.chown "os.chown") 을 사용하여 실제 소유권 변경을 구현해야 합니다.

실제로는, 처리기 생성 함수가 프로젝트 어딘가에 있는 유틸리티 모듈에 있을 수 있습니다. 구성에 있는 다음과 같은 줄 대신:

```python
'()': owned_file_handler,
```

예를 들면 이렇게 쓸 수 있습니다:

```python
'()': 'ext://project.util.owned_file_handler',
```

여기서 `project.util` 은 함수가 있는 패키지의 실제 이름으로 바꿀 수 있습니다. 위의 작업 스크립트에서 `'ext://__main__.owned_file_handler'` 를 사용해도 됩니다. 여기서, 실제 콜러블은 `ext://` 스펙으로부터 [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig") 에 의해 결정됩니다.

이 예제는 희망하건대 다른 형태의 파일 변경을 - 예를 들어 특정 POSIX 권한 비트 설정 - 같은 방법으로 ([`os.chmod()`](../library/os.md#os.chmod "os.chmod") 를 사용해서) 구현하는 방법도 알려줍니다.

물론 이 접근법은 [`FileHandler`](../library/logging.handlers.md#logging.FileHandler "logging.FileHandler") 이외의 처리기 유형으로도 확장될 수 있습니다 - 예를 들어, 회전 파일 처리기 중 하나 또는 다른 유형의 처리기 모두.

## 응용 프로그램 전체에서 특정 포맷 스타일 사용하기

파이썬 3.2에서, [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter") 는 `style` 키워드 매개변수를 얻었는데, 이전 버전과의 호환성을 위해 `%` 를 기본값으로 사용하면서 `{` 또는 `$` 를 지정하면 [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 과 [`string.Template`](../library/string.md#string.Template "string.Template") 에 의해 지원되는 포매팅 접근법을 사용할 수 있도록 합니다. 이것은 로그 되는 최종 출력으로 로깅 메시지를 포매팅하는 것과 관계된 것이고, 개별 로깅 메시지가 만들어지는 방법과는 무관함에 주의하십시오.

로깅 호출([`debug()`](../library/logging.md#logging.Logger.debug "logging.Logger.debug"), [`info()`](../library/logging.md#logging.Logger.info "logging.Logger.info") 등)은 실제 로깅 메시지 자체에 대해서는 위치 매개변수만 받아들이며, 키워드 매개변수는 로깅 호출을 처리하는 방법에 대한 옵션을 결정하는 데만 사용됩니다 (예를 들어 트레이스백 정보를 로깅해야 함을 나타내는 `exc_info` 키워드 매개변수나, 로그에 추가할 추가 문맥 정보를 나타내는 `extra` 키워드 매개변수). 따라서 [`str.format()`](../builtins/stdtypes.md#str.format "str.format")이나 [`string.Template`](../library/string.md#string.Template "string.Template") 문법을 사용하여 직접 로깅 호출을 할 수 없습니다. 내부적으로 logging 패키지가 %-포매팅을 사용하여 포맷 문자열과 변수 인자를 병합하기 때문입니다. 기존 코드에 있는 모든 로깅 호출이 %-포맷 문자열을 사용하고 있을 것이므로, 이전 버전과의 호환성을 유지하면서 이를 변경할 방법은 없습니다.

포맷 스타일을 특정 로거와 연관시키는 제안이 있었지만, 이전 버전과의 호환성 문제가 있는데, 기존 코드가 그 로거 이름으로 %-포매팅을 사용할 수 있기 때문입니다.

제삼자 라이브러리와 여러분의 코드 간에 상호 운용이 가능하도록 로깅 하려면, 개별 로깅 호출 수준에서 포매팅을 결정해야 합니다. 이렇게 할 때 대체 포매팅 스타일을 수용 할 수 있는 몇 가지 길이 열립니다.

### LogRecord 팩토리 사용

파이썬 3.2에서, 위에서 언급 한 [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter") 변경 사항과 함께, logging 패키지는 [`setLogRecordFactory()`](../library/logging.md#logging.setLogRecordFactory "logging.setLogRecordFactory") 함수를 사용하여 사용자가 자신의 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 서브 클래스를 설정할 수 있는 기능을 얻었습니다. 이것을 사용하면, 원하는 일을 하도록 [`getMessage()`](../library/logging.md#logging.LogRecord.getMessage "logging.LogRecord.getMessage") 메서드를 재정의하는 여러분 자신의 `LogRecord` 서브 클래스를 설정할 수 있습니다. 이 메서드의 베이스 클래스 구현이 `msg % args` 포매팅이 일어나는 곳이며, 여러분이 대체 포매팅으로 치환할 수 있는 곳입니다; 그러나, 모든 포매팅 스타일을 지원하면서 다른 코드와의 상호 운용성을 보장하기 위해 %-포매팅을 기본값으로 사용하도록 주의해야 합니다. 또한, 베이스 구현과 마찬가지로 `str(self.msg)` 를 호출하도록 주의해야 합니다.

자세한 정보는 [`setLogRecordFactory()`](../library/logging.md#logging.setLogRecordFactory "logging.setLogRecordFactory")와 [`LogRecord`](../library/logging.md#logging.LogRecord "logging.LogRecord") 에 대한 레퍼런스 설명서를 참조하십시오.

### 사용자 정의 메시지 객체 사용

{}- 및 $-포매팅을 사용하여 개별 로그 메시지를 작성할 수 있는 또 다른, 아마도 더 간단한 방법이 있습니다. ([임의의 객체를 메시지로 사용하기](logging.md#arbitrary-object-messages)에서) 로깅 할 때 임의의 객체를 메시지 포맷 문자열로 사용할 수 있고, logging 패키지는 그 객체에 대해 [`str()`](../builtins/stdtypes.md#str "str") 을 호출하여 실제 형식 문자열을 얻는다고 했던 것을 기억하실 수 있을 겁니다. 다음 두 클래스를 생각해봅시다:

```python
class BraceMessage:
    def __init__(self, fmt, /, *args, **kwargs):
        self.fmt = fmt
        self.args = args
        self.kwargs = kwargs

    def __str__(self):
        return self.fmt.format(*self.args, **self.kwargs)

class DollarMessage:
    def __init__(self, fmt, /, **kwargs):
        self.fmt = fmt
        self.kwargs = kwargs

    def __str__(self):
        from string import Template
        return Template(self.fmt).substitute(**self.kwargs)
```

이 중 하나를 포맷 문자열 대신 사용하면, {}- 또는 $-포매팅을 사용하여 포맷된 로그 출력의 “%(message)s”, “{message}” 또는 “$message” 자리에 나타나는 실제 “message” 부분을 만들 수 있습니다. 어떤 것을 로그 하고 싶을 때마다 클래스 이름을 사용하는 것이 다소 꼴사납다면, 메시지에 `M` 이나 `_` 과 같은 별칭을 사용해서 더 쓸만하게 만들 수 있습니다 (또는 지역화에 `_` 를 사용하고 있다면, 아마도 `__`).

이 접근법의 예가 아래에 나와 있습니다. 먼저, [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 를 사용하는 포매팅입니다:

```python
>>> __ = BraceMessage
>>> print(__('Message with {0} {1}', 2, 'placeholders'))
Message with 2 placeholders
>>> class Point: pass
...
>>> p = Point()
>>> p.x = 0.5
>>> p.y = 0.5
>>> print(__('Message with coordinates: ({point.x:.2f}, {point.y:.2f})', point=p))
Message with coordinates: (0.50, 0.50)
```

두 번째로, [`string.Template`](../library/string.md#string.Template "string.Template") 를 사용하는 포매팅입니다:

```python
>>> __ = DollarMessage
>>> print(__('Message with $num $what', num=2, what='placeholders'))
Message with 2 placeholders
>>>
```

한 가지 주목할 점은 이 접근법으로 인해 성능이 크게 떨어지지 않는다는 것입니다: 실제 포매팅은 로깅 호출을 할 때가 아니라, 로깅된 메시지가 실제로 처리기에 의해 로그로 출력되려고 할 때 (그리고 그럴 경우에만) 일어납니다. 따라서 여러분이 실수할 수 있는 유일하게 약간 특이한 점은 괄호가 포맷 문자열만이 아니라 포맷 문자열과 인자를 둘러싼다는 것입니다. 이는 __ 표기법이 위에 표시된 `XXXMessage` 클래스 중 하나의 생성자 호출에 대한 편의 문법일 뿐이기 때문입니다.

## [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig")로 필터 구성하기

[`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig") 를 사용하여 필터를 구성할 수 *있습니다*. 하지만 처음에는 어떻게 해야 할지 명확하지 않을 수 있습니다 (그래서 이 조리법을 제공합니다). [`Filter`](../library/logging.md#logging.Filter "logging.Filter") 가 표준 라이브러리에 포함된 유일한 필터 클래스이고, 많은 요구 사항을 충족시키지는 않을 것이기 때문에 (오직 베이스 클래스로 제공됩니다), 일반적으로 [`filter()`](../library/logging.md#logging.Filter.filter "logging.Filter.filter") 메서드를 재정의하는 여러분 자신의 `Filter` 서브 클래스를 정의할 필요가 있습니다. 이렇게 하려면, 필터를 생성하는 데 사용될 콜러블을 필터의 구성 딕셔너리에 `()` 키로 지정하십시오 (클래스가 가장 분명하지만 `Filter` 인스턴스를 반환하는 콜러블은 모두 가능합니다). 다음은 완전한 예입니다:

```python
import logging
import logging.config
import sys

class MyFilter(logging.Filter):
    def __init__(self, param=None):
        self.param = param

    def filter(self, record):
        if self.param is None:
            allow = True
        else:
            allow = self.param not in record.msg
        if allow:
            record.msg = 'changed: ' + record.msg
        return allow

LOGGING = {
    'version': 1,
    'filters': {
        'myfilter': {
            '()': MyFilter,
            'param': 'noshow',
        }
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'filters': ['myfilter']
        }
    },
    'root': {
        'level': 'DEBUG',
        'handlers': ['console']
    },
}

if __name__ == '__main__':
    logging.config.dictConfig(LOGGING)
    logging.debug('hello')
    logging.debug('hello - noshow')
```

이 예제는 인스턴스를 만드는 콜러블로 키워드 매개 변수 형식으로 구성 데이터를 전달하는 방법을 보여줍니다. 실행하면, 위의 스크립트는 다음을 인쇄합니다:

```text
changed: hello
```

필터가 구성된 대로 작동하고 있음을 보여줍니다.

주목해야 할 몇 가지 추가 사항:

- 구성에서 직접 참조할 수 없는 경우 (예를 들어, 다른 모듈에 있고 구성 딕셔너리가 있는 곳에서 직접 임포트 할 수 없는 경우), [외부 객체에 대한 액세스](../library/logging.config.md#logging-config-dict-externalobj) 에 설명된 대로 `ext://...` 형식을 사용할 수 있습니다. 예를 들어, 위의 예에서 `MyFilter` 대신 `'ext://__main__.MyFilter'` 를 사용할 수 있습니다.
- 필터뿐만 아니라, 이 기술을 사용자 정의 처리기 및 포매터를 구성하는데 사용할 수도 있습니다. logging이 구성에서 사용자 정의 객체를 어떻게 지원하는지에 대한 더 많은 정보는 [사용자 정의 객체](../library/logging.config.md#logging-config-dict-userdef) 를 보시고, 위의 다른 요리책 조리법 [dictConfig()로 처리기를 사용자 정의하기](#custom-handlers) 도 보십시오.

## 사용자 정의된 예외 포매팅

예외 포매팅을 사용자 정의하고 싶을 때가 있습니다 - 논쟁의 여지는 있지만, 예외 정보가 포함된 경우에도 이벤트 당 정확히 한 줄이 기록되기 원한다고 합시다. 다음 예제처럼, 사용자 정의 포매터 클래스를 사용할 수 있습니다:

```python
import logging

class OneLineExceptionFormatter(logging.Formatter):
    def formatException(self, exc_info):
        """
        Format an exception so that it prints on a single line.
        """
        result = super().formatException(exc_info)
        return repr(result)  # or format into one line however you want to

    def format(self, record):
        s = super().format(record)
        if record.exc_text:
            s = s.replace('\n', '') + '|'
        return s

def configure_logging():
    fh = logging.FileHandler('output.txt', 'w')
    f = OneLineExceptionFormatter('%(asctime)s|%(levelname)s|%(message)s|',
                                  '%d/%m/%Y %H:%M:%S')
    fh.setFormatter(f)
    root = logging.getLogger()
    root.setLevel(logging.DEBUG)
    root.addHandler(fh)

def main():
    configure_logging()
    logging.info('Sample message')
    try:
        x = 1 / 0
    except ZeroDivisionError as e:
        logging.exception('ZeroDivisionError: %s', e)

if __name__ == '__main__':
    main()
```

실행하면, 정확하게 두 줄의 파일이 생성됩니다:

```text
28/01/2015 07:21:23|INFO|Sample message|
28/01/2015 07:21:23|ERROR|ZeroDivisionError: division by zero|'Traceback (most recent call last):\n  File "logtest7.py", line 30, in main\n    x = 1 / 0\nZeroDivisionError: division by zero'|
```

위의 처리는 단순하지만, 예외 정보를 원하는 대로 포맷하는 방법을 알려줍니다. [`traceback`](../library/traceback.md#module-traceback "traceback: Print or retrieve a stack traceback.") 모듈은 더욱 전문화된 요구에 도움이 될 수 있습니다.

## 로깅 메시지 말하기

로깅 메시지를 보여주는 대신 들려주는 것이 바람직한 상황이 있을 수 있습니다. 여러분의 시스템에 텍스트-음성 변환 (TTS) 기능이 있다면 쉽습니다, 파이썬 바인딩이 없어도 됩니다. 대부분의 TTS 시스템에는 실행할 수 있는 명령행 프로그램이 있으며, 이것을 [`subprocess`](../library/subprocess.md#module-subprocess "subprocess: Subprocess management.") 를 사용하여 처리기에서 호출 할 수 있습니다. 여기서 TTS 명령행 프로그램이 사용자와 상호 작용하거나, 완료하는 데 오랜 시간이 걸릴 것으로 기대되지 않으며, 로그 되는 메시지의 빈도가 메시지로 사용자를 압도할 정도로 높지 않으며, 메시지는 동시에 처리되지 않고 한 번에 하나씩 읽어도 된다고 가정합니다. 아래의 예제 구현은 다음 메시지가 처리되기 전에 하나의 메시지를 다 읽을 때까지 대기하고, 이 때문에 다른 처리기가 대기 상태로 유지될 수 있습니다. 다음은 `espeak` TTS 패키지가 사용 가능하다고 가정하는 접근법을 보여주는 간단한 예입니다:

```python
import logging
import subprocess
import sys

class TTSHandler(logging.Handler):
    def emit(self, record):
        msg = self.format(record)
        # Speak slowly in a female English voice
        cmd = ['espeak', '-s150', '-ven+f3', msg]
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE,
                             stderr=subprocess.STDOUT)
        # wait for the program to finish
        p.communicate()

def configure_logging():
    h = TTSHandler()
    root = logging.getLogger()
    root.addHandler(h)
    # the default formatter just returns the message
    root.setLevel(logging.DEBUG)

def main():
    logging.info('Hello')
    logging.debug('Goodbye')

if __name__ == '__main__':
    configure_logging()
    sys.exit(main())
```

실행하면, 이 스크립트는 여성 음성으로 “Hello”와 “Goodbye”를 차례대로 말합니다.

물론 위의 접근법은 다른 TTS 시스템과 명령행에서 실행되는 외부 프로그램을 통해 메시지를 처리 할 수 있는 전혀 다른 시스템에도 적용될 수 있습니다.

## 로깅 메시지를 버퍼링하고 조건부 출력하기

임시 영역에 메시지를 기록하고 특정 조건이 발생할 때만 메시지를 출력하려는 상황이 있을 수 있습니다. 예를 들어, 함수에서 디버그 이벤트를 로깅 하기를 원할 수 있습니다. 함수가 에러 없이 완료되면 수집된 디버그 정보로 로그를 어지럽히고 싶지 않지만, 에러가 있으면 에러뿐만 아니라 모든 디버그 정보를 출력하고 싶습니다.

다음은 로깅이 이러한 방식으로 작동하기 원하는 함수에 데코레이터를 사용하여 이를 수행할 방법을 보여주는 예제입니다. [`logging.handlers.MemoryHandler`](../library/logging.handlers.md#logging.handlers.MemoryHandler "logging.handlers.MemoryHandler") 를 사용하는데, 어떤 상황이 발생할 때까지 로그 된 이벤트를 버퍼링할 수 있도록 하고, 때가 되면 버퍼링 된 이벤트들이 `flush` 됩니다 - 처리를 위해 다른 처리기(`target` 처리기)로 전달됩니다. 기본적으로, `MemoryHandler` 는 버퍼가 다 차거나 수준이 지정된 임계값보다 크거나 같은 이벤트가 발생하면 플러시 됩니다. 사용자 정의 플러시 동작을 원할 경우, 이 조리법을 `MemoryHandler` 의 더 특수한 서브 클래스와 함께 사용할 수 있습니다.

예제 스크립트에는 간단한 함수 `foo` 가 있는데, 모든 로그 수준을 순회하면서, 어떤 수준으로 로그 할지를 `sys.stderr` 에 쓴 다음, 그 수준으로 실제 메시지를 로깅 합니다. 매개 변수를 `foo` 에 전달할 수 있는데, 참이면 ERROR 및 CRITICAL 수준으로 로그 합니다 - 그렇지 않으면 DEBUG, INFO 및 WARNING 수준에서만 로그 합니다.

이 스크립트는 필요한 조건부 로깅을 수행할 데코레이터로 `foo` 를 데코레이트 하기만 합니다. 데코레이터는 로거를 매개 변수로 받고 데코레이트 된 함수가 호출되는 동안 메모리 처리기를 연결합니다. 데코레이터는 target 처리기, 플러싱이 발생해야 하는 수준 및 버퍼 용량(버퍼 된 레코드의 수)을 추가로 매개 변수로 받을 수 있습니다. 이것들은 각각 `sys.stderr` 로 쓰는 [`StreamHandler`](../library/logging.handlers.md#logging.StreamHandler "logging.StreamHandler"), `logging.ERROR`, `100` 을 기본값으로 합니다.

스크립트는 다음과 같습니다:

```python
import logging
from logging.handlers import MemoryHandler
import sys

logger = logging.getLogger(__name__)
logger.addHandler(logging.NullHandler())

def log_if_errors(logger, target_handler=None, flush_level=None, capacity=None):
    if target_handler is None:
        target_handler = logging.StreamHandler()
    if flush_level is None:
        flush_level = logging.ERROR
    if capacity is None:
        capacity = 100
    handler = MemoryHandler(capacity, flushLevel=flush_level, target=target_handler)

    def decorator(fn):
        def wrapper(*args, **kwargs):
            logger.addHandler(handler)
            try:
                return fn(*args, **kwargs)
            except Exception:
                logger.exception('call failed')
                raise
            finally:
                super(MemoryHandler, handler).flush()
                logger.removeHandler(handler)
        return wrapper

    return decorator

def write_line(s):
    sys.stderr.write('%s\n' % s)

def foo(fail=False):
    write_line('about to log at DEBUG ...')
    logger.debug('Actually logged at DEBUG')
    write_line('about to log at INFO ...')
    logger.info('Actually logged at INFO')
    write_line('about to log at WARNING ...')
    logger.warning('Actually logged at WARNING')
    if fail:
        write_line('about to log at ERROR ...')
        logger.error('Actually logged at ERROR')
        write_line('about to log at CRITICAL ...')
        logger.critical('Actually logged at CRITICAL')
    return fail

decorated_foo = log_if_errors(logger)(foo)

if __name__ == '__main__':
    logger.setLevel(logging.DEBUG)
    write_line('Calling undecorated foo with False')
    assert not foo(False)
    write_line('Calling undecorated foo with True')
    assert foo(True)
    write_line('Calling decorated foo with False')
    assert not decorated_foo(False)
    write_line('Calling decorated foo with True')
    assert decorated_foo(True)
```

이 스크립트를 실행하면 다음과 같은 출력이 나타납니다.:

```text
Calling undecorated foo with False
about to log at DEBUG ...
about to log at INFO ...
about to log at WARNING ...
Calling undecorated foo with True
about to log at DEBUG ...
about to log at INFO ...
about to log at WARNING ...
about to log at ERROR ...
about to log at CRITICAL ...
Calling decorated foo with False
about to log at DEBUG ...
about to log at INFO ...
about to log at WARNING ...
Calling decorated foo with True
about to log at DEBUG ...
about to log at INFO ...
about to log at WARNING ...
about to log at ERROR ...
Actually logged at DEBUG
Actually logged at INFO
Actually logged at WARNING
Actually logged at ERROR
about to log at CRITICAL ...
Actually logged at CRITICAL
```

보시다시피, 실제 로깅 출력은 심각도가 ERROR 이상인 이벤트가 기록될 때만 발생하지만, 이 경우 심각도가 낮은 이전 이벤트도 기록됩니다.

물론 전통적인 데코레이션 수단을 쓸 수 있습니다.:

```python
@log_if_errors(logger)
def foo(fail=False):
    ...
```

## 버퍼링을 사용하여 로깅 메시지를 이메일로 보내기

이메일마다 정해진 수의 메시지가 전송되도록 로그 메시지를 이메일로 보내는 방법을 보여주기 위해, [`BufferingHandler`](../library/logging.handlers.md#logging.handlers.BufferingHandler "logging.handlers.BufferingHandler")를 서브 클래싱할 수 있습니다. 구체적인 필요에 맞게 조정할 수 있는 다음 예제에는, SMTP를 통해 무언가를 보내는 데 일반적으로 필요한 것을 지정하는 명령 줄 인자로 스크립트를 실행할 수 있게 하는 간단한 테스트 하네스가 제공됩니다. (필수 인자와 선택적 인자를 보려면 내려받은 스크립트를 `-h` 인자로 실행하십시오.)

```python
import logging
import logging.handlers
import smtplib

class BufferingSMTPHandler(logging.handlers.BufferingHandler):
    def __init__(self, mailhost, port, username, password, fromaddr, toaddrs,
                 subject, capacity):
        logging.handlers.BufferingHandler.__init__(self, capacity)
        self.mailhost = mailhost
        self.mailport = port
        self.username = username
        self.password = password
        self.fromaddr = fromaddr
        if isinstance(toaddrs, str):
            toaddrs = [toaddrs]
        self.toaddrs = toaddrs
        self.subject = subject
        self.setFormatter(logging.Formatter("%(asctime)s %(levelname)-5s %(message)s"))

    def flush(self):
        if len(self.buffer) > 0:
            try:
                smtp = smtplib.SMTP(self.mailhost, self.mailport)
                smtp.starttls()
                smtp.login(self.username, self.password)
                msg = "From: %s\r\nTo: %s\r\nSubject: %s\r\n\r\n" % (self.fromaddr, ','.join(self.toaddrs), self.subject)
                for record in self.buffer:
                    s = self.format(record)
                    msg = msg + s + "\r\n"
                smtp.sendmail(self.fromaddr, self.toaddrs, msg)
                smtp.quit()
            except Exception:
                if logging.raiseExceptions:
                    raise
            self.buffer = []

if __name__ == '__main__':
    import argparse

    ap = argparse.ArgumentParser()
    aa = ap.add_argument
    aa('host', metavar='HOST', help='SMTP server')
    aa('--port', '-p', type=int, default=587, help='SMTP port')
    aa('user', metavar='USER', help='SMTP username')
    aa('password', metavar='PASSWORD', help='SMTP password')
    aa('to', metavar='TO', help='Addressee for emails')
    aa('sender', metavar='SENDER', help='Sender email address')
    aa('--subject', '-s',
       default='Test Logging email from Python logging module (buffering)',
       help='Subject of email')
    options = ap.parse_args()
    logger = logging.getLogger()
    logger.setLevel(logging.DEBUG)
    h = BufferingSMTPHandler(options.host, options.port, options.user,
                             options.password, options.sender,
                             options.to, options.subject, 10)
    logger.addHandler(h)
    for i in range(102):
        logger.info("Info index = %d", i)
    h.flush()
    h.close()
```

이 스크립트를 실행하고 SMTP 서버가 올바르게 설정되어 있으면, 지정한 수신인에게 열한 개의 이메일을 보내는 것을 볼 수 있을 것입니다. 처음 열 개의 이메일에는 각각 열 개의 로그 메시지가 있고, 열한 번째에는 두 개의 메시지가 있습니다. 이는 스크립트에 지정된 대로 102개의 메시지가 됩니다.

## 구성을 통해 UTC(GMT)로 시간을 포맷하기

때로는 UTC를 사용하여 시간을 포맷하고 싶을 수 있는데, 다음에 나오는 `UTCFormatter`와 같은 클래스를 사용하여 할 수 있습니다:

```python
import logging
import time

class UTCFormatter(logging.Formatter):
    converter = time.gmtime
```

이제 [`Formatter`](../library/logging.md#logging.Formatter "logging.Formatter") 대신 코드에서 `UTCFormatter` 를 사용할 수 있습니다. 구성을 통해 이를 수행하려면, 다음에 나오는 완전한 예제에 의해 설명된 접근법으로 [`dictConfig()`](../library/logging.config.md#logging.config.dictConfig "logging.config.dictConfig") API를 사용할 수 있습니다:

```python
import logging
import logging.config
import time

class UTCFormatter(logging.Formatter):
    converter = time.gmtime

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'utc': {
            '()': UTCFormatter,
            'format': '%(asctime)s %(message)s',
        },
        'local': {
            'format': '%(asctime)s %(message)s',
        }
    },
    'handlers': {
        'console1': {
            'class': 'logging.StreamHandler',
            'formatter': 'utc',
        },
        'console2': {
            'class': 'logging.StreamHandler',
            'formatter': 'local',
        },
    },
    'root': {
        'handlers': ['console1', 'console2'],
   }
}

if __name__ == '__main__':
    logging.config.dictConfig(LOGGING)
    logging.warning('The local time is %s', time.asctime())
```

이 스크립트를 실행하면, 다음과 같은 내용을 인쇄합니다:

```text
2015-10-17 12:53:29,501 The local time is Sat Oct 17 13:53:29 2015
2015-10-17 13:53:29,501 The local time is Sat Oct 17 13:53:29 2015
```

시간이 한 처리기에서는 UTC로, 다른 처리기에서는 지역 시간으로 포맷되는 것을 보여줍니다.

## 선택적 로깅을 위해 컨텍스트 관리자 사용하기

로깅 구성을 일시적으로 변경하고 무언가를 한 후에 되돌리는 것이 유용할 때가 있습니다. 이를 위해, 컨텍스트 관리자는 로깅 컨텍스트를 저장하고 복원하는 가장 분명한 방법입니다. 다음은 그러한 컨텍스트 관리자의 간단한 예입니다. 컨텍스트 관리자의 범위 안에서 선택적으로 로깅 수준을 변경하고 로깅 처리기를 추가 할 수 있습니다:

```python
import logging
import sys

class LoggingContext:
    def __init__(self, logger, level=None, handler=None, close=True):
        self.logger = logger
        self.level = level
        self.handler = handler
        self.close = close

    def __enter__(self):
        if self.level is not None:
            self.old_level = self.logger.level
            self.logger.setLevel(self.level)
        if self.handler:
            self.logger.addHandler(self.handler)

    def __exit__(self, et, ev, tb):
        if self.level is not None:
            self.logger.setLevel(self.old_level)
        if self.handler:
            self.logger.removeHandler(self.handler)
        if self.handler and self.close:
            self.handler.close()
        # implicit return of None => don't swallow exceptions
```

수준 값을 지정하면, 로거의 수준은 컨텍스트 관리자가 적용되는 with 블록의 범위 안에서 해당 값으로 설정됩니다. 처리기를 지정하면, 블록 진입 시 로거에 추가되고 블록에서 빠져나갈 때 제거됩니다. 블록을 빠져나갈 때 처리기를 닫도록 관리자에게 요청할 수도 있습니다 - 더는 처리기가 필요하지 않으면 이렇게 할 수 있습니다.

작동 원리를 보여주기 위해, 다음 코드 블록을 위에 추가 할 수 있습니다:

```python
if __name__ == '__main__':
    logger = logging.getLogger('foo')
    logger.addHandler(logging.StreamHandler())
    logger.setLevel(logging.INFO)
    logger.info('1. This should appear just once on stderr.')
    logger.debug('2. This should not appear.')
    with LoggingContext(logger, level=logging.DEBUG):
        logger.debug('3. This should appear once on stderr.')
    logger.debug('4. This should not appear.')
    h = logging.StreamHandler(sys.stdout)
    with LoggingContext(logger, level=logging.DEBUG, handler=h, close=True):
        logger.debug('5. This should appear twice - once on stderr and once on stdout.')
    logger.info('6. This should appear just once on stderr.')
    logger.debug('7. This should not appear.')
```

우리는 초기에 로거 수준을 `INFO` 로 설정합니다. 그래서 메시지 #1은 나타나고 메시지 #2는 나타나지 않습니다. 그다음에 `with` 블록에서 수준을 `DEBUG` 로 임시 변경하면, 메시지 #3이 나타납니다. 블록이 종료되면 로거 수준이 `INFO` 로 복원되므로, 메시지 #4가 표시되지 않습니다. 그다음 `with` 블록에서 수준을 다시 `DEBUG` 로 다시 설정하지만, `sys.stdout` 으로 쓰는 처리기도 추가합니다. 따라서 메시지 #5는 콘솔에 두 번 표시됩니다 (`stderr` 를 통해 한 번, `stdout` 을 통해 한 번). `with` 문장이 완료된 후에 상태는 이전과 같으므로, (메시지 #1처럼) 메시지 #6이 나타나고, (메시지 #2처럼) 메시지 #7은 보이지 않습니다.

이렇게 만든 스크립트를 실행하면, 결과는 다음과 같습니다:

```shell-session
$ python logctx.py
1. This should appear just once on stderr.
3. This should appear once on stderr.
5. This should appear twice - once on stderr and once on stdout.
5. This should appear twice - once on stderr and once on stdout.
6. This should appear just once on stderr.
```

다시 실행하면서 `stderr` 를 `/dev/null` 로 리디렉트하면, 다음과 같이 `stdout` 으로 출력된 메시지만 나타납니다:

```shell-session
$ python logctx.py 2>/dev/null
5. This should appear twice - once on stderr and once on stdout.
```

다시 한번, 하지만 `stdout` 을 `/dev/null` 로 리디렉트하면, 이렇게 됩니다:

```shell-session
$ python logctx.py >/dev/null
1. This should appear just once on stderr.
3. This should appear once on stderr.
5. This should appear twice - once on stderr and once on stdout.
6. This should appear just once on stderr.
```

이 경우, `stdout` 에 인쇄된 메시지 #5는 예상대로 나타나지 않습니다.

물론 여기서 설명한 방법을 일반화 할 수 있습니다. 예를 들어 로깅 필터를 임시로 첨부 할 수 있습니다. 위의 코드는 파이썬 2와 파이썬 3에서 모두 작동합니다.

## CLI 응용 프로그램 시작 템플릿

다음과 같은 것들을 하는 방법을 보여주는 예입니다:

- 명령 줄 인자에 기반한 로깅 수준 사용하기
- 별도의 파일에 있는 여러 부속 명령으로 분기하고, 모두 일관된 방식으로 같은 수준에서 로깅 하기
- 간단하고 최소의 구성을 사용하기

어떤 서비스를 중지, 시작 또는 다시 시작하는 작업을 위한 명령 줄 응용 프로그램이 있다고 가정합니다. 이것은 예시의 목적을 위해 `start.py`, `stop.py` 및 `restart.py`에 개별 명령이 구현되고, 응용 프로그램의 메인 스크립트는 `app.py` 파일이 되도록 구성할 수 있습니다. 명령 줄 인자를 통해 응용 프로그램의 상세도를 제어하려고 하고, `logging.INFO`를 기본값으로 한다고 더 가정해 봅시다. `app.py`를 작성할 수 있는 한 가지 방법은 다음과 같습니다:

```python
import argparse
import importlib
import logging
import os
import sys

def main(args=None):
    scriptname = os.path.basename(__file__)
    parser = argparse.ArgumentParser(scriptname)
    levels = ('DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL')
    parser.add_argument('--log-level', default='INFO', choices=levels)
    subparsers = parser.add_subparsers(dest='command',
                                       help='Available commands:')
    start_cmd = subparsers.add_parser('start', help='Start a service')
    start_cmd.add_argument('name', metavar='NAME',
                           help='Name of service to start')
    stop_cmd = subparsers.add_parser('stop',
                                     help='Stop one or more services')
    stop_cmd.add_argument('names', metavar='NAME', nargs='+',
                          help='Name of service to stop')
    restart_cmd = subparsers.add_parser('restart',
                                        help='Restart one or more services')
    restart_cmd.add_argument('names', metavar='NAME', nargs='+',
                             help='Name of service to restart')
    options = parser.parse_args()
    # the code to dispatch commands could all be in this file. For the purposes
    # of illustration only, we implement each command in a separate module.
    try:
        mod = importlib.import_module(options.command)
        cmd = getattr(mod, 'command')
    except (ImportError, AttributeError):
        print('Unable to find the code for command \'%s\'' % options.command)
        return 1
    # Could get fancy here and load configuration from file or dictionary
    logging.basicConfig(level=options.log_level,
                        format='%(levelname)s %(name)s %(message)s')
    cmd(options)

if __name__ == '__main__':
    sys.exit(main())
```

그리고 `start`, `stop` 및 `restart` 명령은 별도의 모듈로 구현할 수 있습니다, 가령 시작하려면:

```python
# start.py
import logging

logger = logging.getLogger(__name__)

def command(options):
    logger.debug('About to start %s', options.name)
    # actually do the command processing here ...
    logger.info('Started the \'%s\' service.', options.name)
```

그리고 멈추려면:

```python
# stop.py
import logging

logger = logging.getLogger(__name__)

def command(options):
    n = len(options.names)
    if n == 1:
        plural = ''
        services = '\'%s\'' % options.names[0]
    else:
        plural = 's'
        services = ', '.join('\'%s\'' % name for name in options.names)
        i = services.rfind(', ')
        services = services[:i] + ' and ' + services[i + 2:]
    logger.debug('About to stop %s', services)
    # actually do the command processing here ...
    logger.info('Stopped the %s service%s.', services, plural)
```

비슷하게, 다시 시작하려면:

```python
# restart.py
import logging

logger = logging.getLogger(__name__)

def command(options):
    n = len(options.names)
    if n == 1:
        plural = ''
        services = '\'%s\'' % options.names[0]
    else:
        plural = 's'
        services = ', '.join('\'%s\'' % name for name in options.names)
        i = services.rfind(', ')
        services = services[:i] + ' and ' + services[i + 2:]
    logger.debug('About to restart %s', services)
    # actually do the command processing here ...
    logger.info('Restarted the %s service%s.', services, plural)
```

이 응용 프로그램을 기본 로그 수준으로 실행하면, 이런 출력을 얻습니다:

```shell-session
$ python app.py start foo
INFO start Started the 'foo' service.

$ python app.py stop foo bar
INFO stop Stopped the 'foo' and 'bar' services.

$ python app.py restart foo bar baz
INFO restart Restarted the 'foo', 'bar' and 'baz' services.
```

첫 번째 단어는 로깅 수준이고, 두 번째 단어는 이벤트가 로그 된 장소의 모듈이나 패키지 이름입니다.

로깅 수준을 변경하면, 로그로 전송되는 정보를 변경할 수 있습니다. 예를 들어, 우리가 더 많은 정보를 원한다면:

```shell-session
$ python app.py --log-level DEBUG start foo
DEBUG start About to start foo
INFO start Started the 'foo' service.

$ python app.py --log-level DEBUG stop foo bar
DEBUG stop About to stop 'foo' and 'bar'
INFO stop Stopped the 'foo' and 'bar' services.

$ python app.py --log-level DEBUG restart foo bar baz
DEBUG restart About to restart 'foo', 'bar' and 'baz'
INFO restart Restarted the 'foo', 'bar' and 'baz' services.
```

그리고 덜 원한다면:

```shell-session
$ python app.py --log-level WARNING start foo
$ python app.py --log-level WARNING stop foo bar
$ python app.py --log-level WARNING restart foo bar baz
```

이 경우, `WARNING` 수준 이상으로 아무것도 로그 하지 않았으므로, 명령은 콘솔에 아무것도 인쇄하지 않습니다.

## 로깅을 위한 Qt GUI

가끔 제기되는 질문은 GUI 응용 프로그램에 로깅하는 방법에 관한 것입니다. [Qt](https://www.qt.io/) 프레임워크는 [PySide2](https://pypi.org/project/PySide2/)나 [PyQt5](https://pypi.org/project/PyQt5/) 라이브러리를 사용하는 파이썬 바인딩이 있는 인기 있는 크로스 플랫폼 UI 프레임워크입니다.

다음 예는 Qt GUI에 로그 하는 방법을 보여줍니다. 이것은 콜러블을 취하는 간단한 `QtHandler` 클래스를 소개합니다. 이 클래스는 GUI 업데이트를 하는 메인 스레드의 슬롯이어야 합니다. 또한 UI 자체 (수동 로깅을 위한 버튼을 통해) 뿐만 아니라 백그라운드에서 작업하는 작업자 스레드에서 GUI에 로그 하는 방법을 보여주기 위해 작업자 스레드도 만듭니다 (여기서는, 단지 임의의 짧은 지연을 주고 임의의 수준으로 메시지를 로깅 합니다).

작업자 스레드는 [`threading`](../library/threading.md#module-threading "threading: Thread-based parallelism.") 모듈 대신 Qt의 `QThread` 클래스를 사용하여 구현되는데, 다른 `Qt` 구성 요소와 더 잘 통합되는 `QThread`를 사용해야 하는 상황이 있기 때문입니다.

이 코드는 `PySide6`, `PyQt6`, `PySide2` 또는 `PyQt5`의 최신 릴리스에서 작동해야 합니다. 이 접근법을 이전 버전의 Qt에 맞게 조정할 수 있을 것입니다. 더 자세한 정보는 코드 조각의 주석을 참조하십시오.

```python
import logging
import random
import sys
import time

# Deal with minor differences between different Qt packages
try:
    from PySide6 import QtCore, QtGui, QtWidgets
    Signal = QtCore.Signal
    Slot = QtCore.Slot
except ImportError:
    try:
        from PyQt6 import QtCore, QtGui, QtWidgets
        Signal = QtCore.pyqtSignal
        Slot = QtCore.pyqtSlot
    except ImportError:
        try:
            from PySide2 import QtCore, QtGui, QtWidgets
            Signal = QtCore.Signal
            Slot = QtCore.Slot
        except ImportError:
            from PyQt5 import QtCore, QtGui, QtWidgets
            Signal = QtCore.pyqtSignal
            Slot = QtCore.pyqtSlot

logger = logging.getLogger(__name__)

#
# Signals need to be contained in a QObject or subclass in order to be correctly
# initialized.
#
class Signaller(QtCore.QObject):
    signal = Signal(str, logging.LogRecord)

#
# Output to a Qt GUI is only supposed to happen on the main thread. So, this
# handler is designed to take a slot function which is set up to run in the main
# thread. In this example, the function takes a string argument which is a
# formatted log message, and the log record which generated it. The formatted
# string is just a convenience - you could format a string for output any way
# you like in the slot function itself.
#
# You specify the slot function to do whatever GUI updates you want. The handler
# doesn't know or care about specific UI elements.
#
class QtHandler(logging.Handler):
    def __init__(self, slotfunc, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.signaller = Signaller()
        self.signaller.signal.connect(slotfunc)

    def emit(self, record):
        s = self.format(record)
        self.signaller.signal.emit(s, record)

#
# This example uses QThreads, which means that the threads at the Python level
# are named something like "Dummy-1". The function below gets the Qt name of the
# current thread.
#
def ctname():
    return QtCore.QThread.currentThread().objectName()

#
# Used to generate random levels for logging.
#
LEVELS = (logging.DEBUG, logging.INFO, logging.WARNING, logging.ERROR,
          logging.CRITICAL)

#
# This worker class represents work that is done in a thread separate to the
# main thread. The way the thread is kicked off to do work is via a button press
# that connects to a slot in the worker.
#
# Because the default threadName value in the LogRecord isn't much use, we add
# a qThreadName which contains the QThread name as computed above, and pass that
# value in an "extra" dictionary which is used to update the LogRecord with the
# QThread name.
#
# This example worker just outputs messages sequentially, interspersed with
# random delays of the order of a few seconds.
#
class Worker(QtCore.QObject):
    @Slot()
    def start(self):
        extra = {'qThreadName': ctname() }
        logger.debug('Started work', extra=extra)
        i = 1
        # Let the thread run until interrupted. This allows reasonably clean
        # thread termination.
        while not QtCore.QThread.currentThread().isInterruptionRequested():
            delay = 0.5 + random.random() * 2
            time.sleep(delay)
            try:
                if random.random() < 0.1:
                    raise ValueError('Exception raised: %d' % i)
                else:
                    level = random.choice(LEVELS)
                    logger.log(level, 'Message after delay of %3.1f: %d', delay, i, extra=extra)
            except ValueError as e:
                logger.exception('Failed: %s', e, extra=extra)
            i += 1

#
# Implement a simple UI for this cookbook example. This contains:
#
# * A read-only text edit window which holds formatted log messages
# * A button to start work and log stuff in a separate thread
# * A button to log something from the main thread
# * A button to clear the log window
#
class Window(QtWidgets.QWidget):

    COLORS = {
        logging.DEBUG: 'black',
        logging.INFO: 'blue',
        logging.WARNING: 'orange',
        logging.ERROR: 'red',
        logging.CRITICAL: 'purple',
    }

    def __init__(self, app):
        super().__init__()
        self.app = app
        self.textedit = te = QtWidgets.QPlainTextEdit(self)
        # Set whatever the default monospace font is for the platform
        f = QtGui.QFont('nosuchfont')
        if hasattr(f, 'Monospace'):
            f.setStyleHint(f.Monospace)
        else:
            f.setStyleHint(f.StyleHint.Monospace)  # for Qt6
        te.setFont(f)
        te.setReadOnly(True)
        PB = QtWidgets.QPushButton
        self.work_button = PB('Start background work', self)
        self.log_button = PB('Log a message at a random level', self)
        self.clear_button = PB('Clear log window', self)
        self.handler = h = QtHandler(self.update_status)
        # Remember to use qThreadName rather than threadName in the format string.
        fs = '%(asctime)s %(qThreadName)-12s %(levelname)-8s %(message)s'
        formatter = logging.Formatter(fs)
        h.setFormatter(formatter)
        logger.addHandler(h)
        # Set up to terminate the QThread when we exit
        app.aboutToQuit.connect(self.force_quit)

        # Lay out all the widgets
        layout = QtWidgets.QVBoxLayout(self)
        layout.addWidget(te)
        layout.addWidget(self.work_button)
        layout.addWidget(self.log_button)
        layout.addWidget(self.clear_button)
        self.setFixedSize(900, 400)

        # Connect the non-worker slots and signals
        self.log_button.clicked.connect(self.manual_update)
        self.clear_button.clicked.connect(self.clear_display)

        # Start a new worker thread and connect the slots for the worker
        self.start_thread()
        self.work_button.clicked.connect(self.worker.start)
        # Once started, the button should be disabled
        self.work_button.clicked.connect(lambda : self.work_button.setEnabled(False))

    def start_thread(self):
        self.worker = Worker()
        self.worker_thread = QtCore.QThread()
        self.worker.setObjectName('Worker')
        self.worker_thread.setObjectName('WorkerThread')  # for qThreadName
        self.worker.moveToThread(self.worker_thread)
        # This will start an event loop in the worker thread
        self.worker_thread.start()

    def kill_thread(self):
        # Just tell the worker to stop, then tell it to quit and wait for that
        # to happen
        self.worker_thread.requestInterruption()
        if self.worker_thread.isRunning():
            self.worker_thread.quit()
            self.worker_thread.wait()
        else:
            print('worker has already exited.')

    def force_quit(self):
        # For use when the window is closed
        if self.worker_thread.isRunning():
            self.kill_thread()

    # The functions below update the UI and run in the main thread because
    # that's where the slots are set up

    @Slot(str, logging.LogRecord)
    def update_status(self, status, record):
        color = self.COLORS.get(record.levelno, 'black')
        s = '<pre><font color="%s">%s</font></pre>' % (color, status)
        self.textedit.appendHtml(s)

    @Slot()
    def manual_update(self):
        # This function uses the formatted message passed in, but also uses
        # information from the record to format the message in an appropriate
        # color according to its severity (level).
        level = random.choice(LEVELS)
        extra = {'qThreadName': ctname() }
        logger.log(level, 'Manually logged!', extra=extra)

    @Slot()
    def clear_display(self):
        self.textedit.clear()

def main():
    QtCore.QThread.currentThread().setObjectName('MainThread')
    logging.getLogger().setLevel(logging.DEBUG)
    app = QtWidgets.QApplication(sys.argv)
    example = Window(app)
    example.show()
    if hasattr(app, 'exec'):
        rc = app.exec()
    else:
        rc = app.exec_()
    sys.exit(rc)

if __name__=='__main__':
    main()
```

## RFC5424를 지원하는 syslog로 로깅하기

[**RFC 5424**](https://datatracker.ietf.org/doc/html/rfc5424.html)는 2009년에 나왔지만, 대부분의 syslog 서버는 기본적으로 2001년에 나온 더 오래된 [**RFC 3164**](https://datatracker.ietf.org/doc/html/rfc3164.html)를 사용하도록 구성되어 있습니다. 2003년에 파이썬에 `logging`이 추가되었을 때, 당시 더 이른 (그리고 유일하게 존재하던) 프로토콜을 지원했습니다. RFC 5424가 나온 이후에도, syslog 서버에 널리 배포되지 않았기 때문에, [`SysLogHandler`](../library/logging.handlers.md#logging.handlers.SysLogHandler "logging.handlers.SysLogHandler") 기능은 갱신되지 않았습니다.

RFC 5424에는 구조화된 데이터에 대한 지원과 같은 몇 가지 유용한 기능이 포함되어 있으며, 이를 지원하는 syslog 서버로 로깅할 수 있어야 한다면, 다음과 같은 서브 클래싱된 처리기로 할 수 있습니다:

```python
import datetime as dt
import logging.handlers
import re
import socket
import time

class SysLogHandler5424(logging.handlers.SysLogHandler):

    tz_offset = re.compile(r'([+-]\d{2})(\d{2})$')
    escaped = re.compile(r'([\]"\\])')

    def __init__(self, *args, **kwargs):
        self.msgid = kwargs.pop('msgid', None)
        self.appname = kwargs.pop('appname', None)
        super().__init__(*args, **kwargs)

    def format(self, record):
        version = 1
        asctime = dt.datetime.fromtimestamp(record.created).isoformat()
        m = self.tz_offset.prefixmatch(time.strftime('%z'))
        has_offset = False
        if m and time.timezone:
            hrs, mins = m.groups()
            if int(hrs) or int(mins):
                has_offset = True
        if not has_offset:
            asctime += 'Z'
        else:
            asctime += f'{hrs}:{mins}'
        try:
            hostname = socket.gethostname()
        except Exception:
            hostname = '-'
        appname = self.appname or '-'
        procid = record.process
        msgid = '-'
        msg = super().format(record)
        sdata = '-'
        if hasattr(record, 'structured_data'):
            sd = record.structured_data
            # This should be a dict where the keys are SD-ID and the value is a
            # dict mapping PARAM-NAME to PARAM-VALUE (refer to the RFC for what these
            # mean)
            # There's no error checking here - it's purely for illustration, and you
            # can adapt this code for use in production environments
            parts = []

            def replacer(m):
                g = m.groups()
                return '\\' + g[0]

            for sdid, dv in sd.items():
                part = f'[{sdid}'
                for k, v in dv.items():
                    s = str(v)
                    s = self.escaped.sub(replacer, s)
                    part += f' {k}="{s}"'
                part += ']'
                parts.append(part)
            sdata = ''.join(parts)
        return f'{version} {asctime} {hostname} {appname} {procid} {msgid} {sdata} {msg}'
```

위의 코드를 완전히 이해하려면 RFC 5424에 익숙해야 하며, 약간 다른 요구 사항이 있을 수도 있습니다 (예를 들어 구조적 데이터를 로그에 전달하는 방법). 그렇더라도, 위의 코드는 여러분의 구체적인 필요에 맞게 조정할 수 있을 것입니다. 위의 처리기를 사용하면, 다음과 같은 방식으로 구조화된 데이터를 전달합니다:

```python
sd = {
    'foo@12345': {'bar': 'baz', 'baz': 'bozz', 'fizz': r'buzz'},
    'foo@54321': {'rab': 'baz', 'zab': 'bozz', 'zzif': r'buzz'}
}
extra = {'structured_data': sd}
i = 1
logger.debug('Message %d', i, extra=extra)
```

## 로거를 출력 스트림처럼 다루는 방법

때로는, 기록할 파일류 객체를 기대하는 제삼자 API와 연동해야 하지만, API의 출력을 로거로 보내고 싶을 수 있습니다. 로거를 파일류 API로 감싸는 클래스를 사용하여 이렇게 할 수 있습니다. 다음은 그러한 클래스를 보여주는 짧은 스크립트입니다:

```python
import logging

class LoggerWriter:
    def __init__(self, logger, level):
        self.logger = logger
        self.level = level

    def write(self, message):
        if message != '\n':  # avoid printing bare newlines, if you like
            self.logger.log(self.level, message)

    def flush(self):
        # doesn't actually do anything, but might be expected of a file-like
        # object - so optional depending on your situation
        pass

    def close(self):
        # doesn't actually do anything, but might be expected of a file-like
        # object - so optional depending on your situation. You might want
        # to set a flag so that later calls to write raise an exception
        pass

def main():
    logging.basicConfig(level=logging.DEBUG)
    logger = logging.getLogger('demo')
    info_fp = LoggerWriter(logger, logging.INFO)
    debug_fp = LoggerWriter(logger, logging.DEBUG)
    print('An INFO message', file=info_fp)
    print('A DEBUG message', file=debug_fp)

if __name__ == "__main__":
    main()
```

이 스크립트를 실행하면, 다음과 같이 인쇄합니다

```text
INFO:demo:An INFO message
DEBUG:demo:A DEBUG message
```

다음과 같이 하여 `LoggerWriter`를 사용해 `sys.stdout`과 `sys.stderr`를 리디렉션할 수도 있습니다:

```python
import sys

sys.stdout = LoggerWriter(logger, logging.INFO)
sys.stderr = LoggerWriter(logger, logging.WARNING)
```

필요에 맞게 로깅을 구성한 *후에* 이렇게 해야 합니다. 위의 예에서는, [`basicConfig()`](../library/logging.md#logging.basicConfig "logging.basicConfig") 호출이 이를 수행합니다 (`LoggerWriter` 인스턴스로 덮어쓰기 *전의* `sys.stderr` 값을 사용합니다). 그러면, 다음과 같은 종류의 결과를 얻게 됩니다:

```pycon
>>> print('Foo')
INFO:demo:Foo
>>> print('Bar', file=sys.stderr)
WARNING:demo:Bar
>>>
```

물론, 위의 예제들은 [`basicConfig()`](../library/logging.md#logging.basicConfig "logging.basicConfig")가 사용하는 포맷에 따라 출력을 보여주지만, 로깅을 구성할 때 다른 포매터를 사용할 수 있습니다.

위의 방식에서는, 버퍼링과 가로채는 쓰기 호출의 순서에 어느 정도 좌우된다는 점에 유의하십시오. 예를 들어, 위의 `LoggerWriter` 정의를 사용할 때, 다음과 같은 조각이 있으면

```python
sys.stderr = LoggerWriter(logger, logging.WARNING)
1 / 0
```

스크립트를 실행한 결과는 다음과 같습니다

```text
WARNING:demo:Traceback (most recent call last):

WARNING:demo:  File "/home/runner/cookbook-loggerwriter/test.py", line 53, in <module>

WARNING:demo:
WARNING:demo:main()
WARNING:demo:  File "/home/runner/cookbook-loggerwriter/test.py", line 49, in main

WARNING:demo:
WARNING:demo:1 / 0
WARNING:demo:ZeroDivisionError
WARNING:demo::
WARNING:demo:division by zero
```

보시다시피, 이 출력은 이상적이지 않습니다. 이는 `sys.stderr`에 쓰는 하부 코드가 여러 번 쓰기를 하고, 각각이 별도의 로깅된 줄이 되기 때문입니다 (예를 들어, 위의 마지막 세 줄). 이 문제를 해결하려면, 내용을 버퍼링하고 줄 넘김이 보일 때만 로그 줄을 출력해야 합니다. 약간 더 나은 `LoggerWriter` 구현을 사용해 봅시다:

```python
class BufferingLoggerWriter(LoggerWriter):
    def __init__(self, logger, level):
        super().__init__(logger, level)
        self.buffer = ''

    def write(self, message):
        if '\n' not in message:
            self.buffer += message
        else:
            parts = message.split('\n')
            if self.buffer:
                s = self.buffer + parts.pop(0)
                self.logger.log(self.level, s)
            self.buffer = parts.pop()
            for part in parts:
                self.logger.log(self.level, part)
```

이것은 단지 줄 넘김이 보일 때까지 내용을 버퍼링한 다음, 완전한 줄을 로깅합니다. 이 접근법을 사용하면, 더 나은 출력을 얻습니다:

```text
WARNING:demo:Traceback (most recent call last):
WARNING:demo:  File "/home/runner/cookbook-loggerwriter/main.py", line 55, in <module>
WARNING:demo:    main()
WARNING:demo:  File "/home/runner/cookbook-loggerwriter/main.py", line 52, in main
WARNING:demo:    1/0
WARNING:demo:ZeroDivisionError: division by zero
```

## 로깅 출력에서 줄 넘김을 균일하게 처리하는 방법

일반적으로, (가령 콘솔이나 파일에) 로깅되는 메시지는 한 줄의 텍스트로 구성됩니다. 그러나, 때로는 메시지나 그 인자에 줄 넘김이 포함되어 있어서 여러 줄로 된 메시지를 처리해야 할 때가 있습니다. 각 줄이 별도로 로깅된 것처럼 포맷하려면, 다음 조각에서와 같이 처리기 믹스인을 사용할 수 있습니다:

```python
# Assume this is in a module mymixins.py
import copy

class MultilineMixin:
    def emit(self, record):
        s = record.getMessage()
        if '\n' not in s:
            super().emit(record)
        else:
            lines = s.splitlines()
            rec = copy.copy(record)
            rec.args = None
            for line in lines:
                rec.msg = line
                super().emit(rec)
```

다음 스크립트에서와 같이 믹스인을 사용할 수 있습니다:

```python
import logging

from mymixins import MultilineMixin

logger = logging.getLogger(__name__)

class StreamHandler(MultilineMixin, logging.StreamHandler):
    pass

if __name__ == '__main__':
    logging.basicConfig(level=logging.DEBUG, format='%(asctime)s %(levelname)-9s %(message)s',
                        handlers = [StreamHandler()])
    logger.debug('Single line')
    logger.debug('Multiple lines:\nfool me once ...')
    logger.debug('Another single line')
    logger.debug('Multiple lines:\n%s', 'fool me ...\ncan\'t get fooled again')
```

스크립트를 실행하면, 다음과 같이 인쇄합니다:

```text
2025-07-02 13:54:47,234 DEBUG     Single line
2025-07-02 13:54:47,234 DEBUG     Multiple lines:
2025-07-02 13:54:47,234 DEBUG     fool me once ...
2025-07-02 13:54:47,234 DEBUG     Another single line
2025-07-02 13:54:47,234 DEBUG     Multiple lines:
2025-07-02 13:54:47,234 DEBUG     fool me ...
2025-07-02 13:54:47,234 DEBUG     can't get fooled again
```

반면에, [로그 주입](https://owasp.org/www-community/attacks/Log_Injection)이 우려된다면, 다음 예제와 같이 줄 넘김을 이스케이프 하는 포매터를 사용할 수 있습니다:

```python
import logging

logger = logging.getLogger(__name__)

class EscapingFormatter(logging.Formatter):
    def format(self, record):
        s = super().format(record)
        return s.replace('\n', r'\n')

if __name__ == '__main__':
    h = logging.StreamHandler()
    h.setFormatter(EscapingFormatter('%(asctime)s %(levelname)-9s %(message)s'))
    logging.basicConfig(level=logging.DEBUG, handlers = [h])
    logger.debug('Single line')
    logger.debug('Multiple lines:\nfool me once ...')
    logger.debug('Another single line')
    logger.debug('Multiple lines:\n%s', 'fool me ...\ncan\'t get fooled again')
```

물론, 여러분에게 가장 적합한 어떤 이스케이프 방식이든 사용할 수 있습니다. 스크립트를 실행하면, 다음과 같은 출력을 생성해야 합니다:

```text
2025-07-09 06:47:33,783 DEBUG     Single line
2025-07-09 06:47:33,783 DEBUG     Multiple lines:\nfool me once ...
2025-07-09 06:47:33,783 DEBUG     Another single line
2025-07-09 06:47:33,783 DEBUG     Multiple lines:\nfool me ...\ncan't get fooled again
```

이스케이프 동작은 이전 버전과의 호환성을 깨뜨리므로, 표준 라이브러리의 기본값이 될 수 없습니다.

## 피해야 할 패턴

앞선 섹션들에서 여러분이 하거나 다뤄야 할 수 있는 일을 하는 방법을 설명했지만, *도움이 되지 않아서* 대부분의 경우 피해야 하는 몇 가지 사용 패턴도 언급할 가치가 있습니다. 다음 섹션들에는 특별한 순서가 없습니다.

### 같은 로그 파일을 여러 번 열기

윈도우에서는, 같은 파일을 여러 번 여는 것이 “다른 프로세스가 파일을 사용 중입니다” 에러로 이어지므로 일반적으로 그렇게 할 수 없습니다. 그러나, POSIX 플랫폼에서는 같은 파일을 여러 번 열어도 아무런 에러가 발생하지 않습니다. 이는 실수로 일어날 수 있습니다, 예를 들어 다음과 같은 경우입니다:

- 같은 파일을 참조하는 파일 처리기를 두 번 이상 추가합니다 (예를 들어 복사하고 붙여넣은 후 변경하는 것을 잊은 에러로 인해).
- 이름이 달라서 다른 것으로 보이지만, 하나가 다른 하나에 대한 심볼릭 링크이기 때문에 같은 두 파일을 엽니다.
- 프로세스를 포크하고, 그 후 부모와 자식이 모두 같은 파일에 대한 참조를 갖습니다. 예를 들어, 이는 [`multiprocessing`](../library/multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.") 모듈을 사용하여 일어날 수 있습니다.

파일을 여러 번 여는 것은 대부분의 경우 작동하는 것처럼 *보일* 수 있지만, 실제로는 여러 가지 문제로 이어질 수 있습니다:

- 여러 스레드나 프로세스가 같은 파일에 쓰려고 하므로 로깅 출력이 깨질 수 있습니다. logging이 여러 스레드가 같은 처리기 인스턴스를 동시에 사용하는 것은 방지하지만, 우연히 같은 파일을 가리키는 서로 다른 두 처리기 인스턴스를 사용하여 서로 다른 두 스레드가 동시에 쓰기를 시도하는 경우에는 그러한 보호가 없습니다.
- 파일을 삭제하려는 시도가 (예를 들어 파일 회전 중에) 그 파일을 가리키는 다른 참조가 있기 때문에 조용히 실패합니다. 이는 혼란과 디버깅 시간의 낭비로 이어질 수 있습니다 - 로그 항목이 예상치 못한 곳에 기록되거나, 완전히 손실됩니다. 또는 이동되었어야 할 파일이 제자리에 남아, 크기 기반 회전이 시행되고 있을 것임에도 예상치 못하게 크기가 커집니다.

이러한 문제를 피하려면 [여러 프로세스에서 단일 파일에 로깅 하기](#multiple-processes)에 설명된 기법을 사용하십시오.

### 로거를 클래스의 어트리뷰트로 사용하거나 매개변수로 전달하기

이렇게 해야 하는 특이한 경우가 있을 수 있지만, 로거는 싱글톤이므로 일반적으로 의미가 없습니다. 코드는 항상 `logging.getLogger(name)`을 사용하여 이름으로 주어진 로거 인스턴스에 액세스할 수 있으므로, 인스턴스를 전달하고 인스턴스 어트리뷰트로 보관하는 것은 무의미합니다. 자바나 C#과 같은 다른 언어에서는 로거가 흔히 정적 클래스 어트리뷰트임에 유의하십시오. 그러나, 이 패턴은 (클래스가 아니라) 모듈이 소프트웨어 분해의 단위인 파이썬에서는 의미가 없습니다.

### 라이브러리의 로거에 [`NullHandler`](../library/logging.handlers.md#logging.NullHandler "logging.NullHandler") 이외의 처리기 추가하기

처리기, 포매터 및 필터를 추가하여 로깅을 구성하는 것은 라이브러리 개발자가 아니라 응용 프로그램 개발자의 책임입니다. 라이브러리를 유지 보수하고 있다면, [`NullHandler`](../library/logging.handlers.md#logging.NullHandler "logging.NullHandler") 인스턴스 이외의 처리기를 여러분의 로거에 추가하지 않도록 하십시오.

### 많은 로거 만들기

로거는 스크립트 실행 중에 절대 해제되지 않는 싱글톤이므로, 많은 로거를 만들면 해제할 수 없는 메모리를 소모하게 됩니다. 예를 들어 처리한 파일마다 또는 만들어진 네트워크 연결마다 로거를 만드는 대신, 로그에 문맥 정보를 전달하기 위한 [기존 메커니즘](#context-info)을 사용하고, 만드는 로거를 응용 프로그램 안의 영역(일반적으로 모듈이지만, 때로는 그보다 약간 더 세분된 것)을 설명하는 것으로 제한하십시오.

## 기타 자료

더 보기

**모듈 [`logging`](../library/logging.md#module-logging "logging: Flexible event logging system for applications.")**
  logging 모듈에 대한 API 레퍼런스

**모듈 [`logging.config`](../library/logging.config.md#module-logging.config "logging.config: Configuration of the logging module.")**
  logging 모듈용 구성 API.

**모듈 [`logging.handlers`](../library/logging.handlers.md#module-logging.handlers "logging.handlers: Handlers for the logging module.")**
  logging 모듈에 포함된 유용한 처리기.

[기초 자습서](logging.md#logging-basic-tutorial)

[고급 자습서](logging.md#logging-advanced-tutorial)
