(function(){var $jscomp = $jscomp || {};
$jscomp.scope = {};
$jscomp.ASSUME_ES5 = !1;
$jscomp.ASSUME_ES6 = !1;
$jscomp.ASSUME_ES2020 = !1;
$jscomp.ASSUME_NO_NATIVE_MAP = !1;
$jscomp.ASSUME_NO_NATIVE_SET = !1;
$jscomp.ISOLATE_POLYFILLS = !1;
$jscomp.FORCE_POLYFILL_PROMISE = !1;
$jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION = !1;
$jscomp.INSTRUMENT_ASYNC_CONTEXT = !0;
$jscomp.defineProperty = $jscomp.ASSUME_ES5 || typeof Object.defineProperties == "function" ? Object.defineProperty : function(target, property, descriptor) {
  if (target == Array.prototype || target == Object.prototype) {
    return target;
  }
  target[property] = descriptor.value;
  return target;
};
$jscomp.getGlobal = function(passedInThis) {
  for (var possibleGlobals = ["object" == typeof globalThis && globalThis, passedInThis, "object" == typeof window && window, "object" == typeof self && self, "object" == typeof global && global], i = 0; i < possibleGlobals.length; ++i) {
    var maybeGlobal = possibleGlobals[i];
    if (maybeGlobal && maybeGlobal.Math == Math) {
      return maybeGlobal;
    }
  }
  throw Error("Cannot find global object");
};
$jscomp.global = $jscomp.ASSUME_ES2020 ? globalThis : $jscomp.getGlobal(this);
$jscomp.IS_SYMBOL_NATIVE = typeof Symbol === "function" && typeof Symbol("x") === "symbol";
$jscomp.TRUST_ES6_POLYFILLS = !$jscomp.ISOLATE_POLYFILLS || $jscomp.IS_SYMBOL_NATIVE;
$jscomp.polyfills = {};
$jscomp.propertyToPolyfillSymbol = {};
$jscomp.POLYFILL_PREFIX = "$jscp$";
var $jscomp$lookupPolyfilledValue = function(target, property, isOptionalAccess) {
  if (!isOptionalAccess || target != null) {
    var obfuscatedName = $jscomp.propertyToPolyfillSymbol[property];
    if (obfuscatedName == null) {
      return target[property];
    }
    var polyfill = target[obfuscatedName];
    return polyfill !== void 0 ? polyfill : target[property];
  }
};
$jscomp.polyfill = function(target, polyfill, fromLang, toLang) {
  polyfill && ($jscomp.ISOLATE_POLYFILLS ? $jscomp.polyfillIsolated(target, polyfill, fromLang, toLang) : $jscomp.polyfillUnisolated(target, polyfill, fromLang, toLang));
};
$jscomp.polyfillUnisolated = function(target, polyfill, fromLang, toLang) {
  for (var obj = $jscomp.global, split = target.split("."), i = 0; i < split.length - 1; i++) {
    var key = split[i];
    if (!(key in obj)) {
      return;
    }
    obj = obj[key];
  }
  var property = split[split.length - 1], orig = obj[property], impl = polyfill(orig);
  impl != orig && impl != null && $jscomp.defineProperty(obj, property, {configurable:!0, writable:!0, value:impl});
};
$jscomp.polyfillIsolated = function(target, polyfill, fromLang, toLang) {
  var split = target.split("."), isSimpleName = split.length === 1, root = split[0];
  var ownerObject = !isSimpleName && root in $jscomp.polyfills ? $jscomp.polyfills : $jscomp.global;
  for (var i = 0; i < split.length - 1; i++) {
    var key = split[i];
    if (!(key in ownerObject)) {
      return;
    }
    ownerObject = ownerObject[key];
  }
  var property = split[split.length - 1], nativeImpl = $jscomp.IS_SYMBOL_NATIVE && fromLang === "es6" ? ownerObject[property] : null, impl = polyfill(nativeImpl);
  if (impl != null) {
    if (isSimpleName) {
      $jscomp.defineProperty($jscomp.polyfills, property, {configurable:!0, writable:!0, value:impl});
    } else if (impl !== nativeImpl) {
      if ($jscomp.propertyToPolyfillSymbol[property] === void 0) {
        var BIN_ID = Math.random() * 1E9 >>> 0;
        $jscomp.propertyToPolyfillSymbol[property] = $jscomp.IS_SYMBOL_NATIVE ? $jscomp.global.Symbol(property) : $jscomp.POLYFILL_PREFIX + BIN_ID + "$" + property;
      }
      $jscomp.defineProperty(ownerObject, $jscomp.propertyToPolyfillSymbol[property], {configurable:!0, writable:!0, value:impl});
    }
  }
};
$jscomp.arrayIteratorImpl = function(array) {
  var index = 0;
  return function() {
    return index < array.length ? {done:!1, value:array[index++]} : {done:!0};
  };
};
$jscomp.arrayIterator = function(array) {
  return {next:$jscomp.arrayIteratorImpl(array)};
};
$jscomp.makeIterator = function(iterable) {
  var iteratorFunction = typeof Symbol != "undefined" && Symbol.iterator && iterable[Symbol.iterator];
  if (iteratorFunction) {
    return iteratorFunction.call(iterable);
  }
  if (typeof iterable.length == "number") {
    return $jscomp.arrayIterator(iterable);
  }
  throw Error(String(iterable) + " is not an iterable or ArrayLike");
};
$jscomp.polyfill("Promise", function(NativePromise) {
  function AsyncExecutor() {
    this.batch_ = null;
  }
  function resolvingPromise(opt_value) {
    return opt_value instanceof PolyfillPromise ? opt_value : new PolyfillPromise(function(resolve, reject) {
      resolve(opt_value);
    });
  }
  if (NativePromise && (!($jscomp.FORCE_POLYFILL_PROMISE || $jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION && typeof $jscomp.global.PromiseRejectionEvent === "undefined") || !$jscomp.global.Promise || $jscomp.global.Promise.toString().indexOf("[native code]") === -1)) {
    return NativePromise;
  }
  AsyncExecutor.prototype.asyncExecute = function(f) {
    if (this.batch_ == null) {
      this.batch_ = [];
      var self = this;
      this.asyncExecuteFunction(function() {
        self.executeBatch_();
      });
    }
    this.batch_.push(f);
  };
  var nativeSetTimeout = $jscomp.global.setTimeout;
  AsyncExecutor.prototype.asyncExecuteFunction = function(f) {
    nativeSetTimeout(f, 0);
  };
  AsyncExecutor.prototype.executeBatch_ = function() {
    for (; this.batch_ && this.batch_.length;) {
      var executingBatch = this.batch_;
      this.batch_ = [];
      for (var i = 0; i < executingBatch.length; ++i) {
        var f = executingBatch[i];
        executingBatch[i] = null;
        try {
          f();
        } catch (error) {
          this.asyncThrow_(error);
        }
      }
    }
    this.batch_ = null;
  };
  AsyncExecutor.prototype.asyncThrow_ = function(exception) {
    this.asyncExecuteFunction(function() {
      throw exception;
    });
  };
  var PolyfillPromise = function(executor) {
    this.state_ = 0;
    this.result_ = void 0;
    this.onSettledCallbacks_ = [];
    this.isRejectionHandled_ = !1;
    var resolveAndReject = this.createResolveAndReject_();
    try {
      executor(resolveAndReject.resolve, resolveAndReject.reject);
    } catch (e) {
      resolveAndReject.reject(e);
    }
  };
  PolyfillPromise.prototype.createResolveAndReject_ = function() {
    function firstCallWins(method) {
      return function(x) {
        alreadyCalled || (alreadyCalled = !0, method.call(thisPromise, x));
      };
    }
    var thisPromise = this, alreadyCalled = !1;
    return {resolve:firstCallWins(this.resolveTo_), reject:firstCallWins(this.reject_)};
  };
  PolyfillPromise.prototype.resolveTo_ = function(value) {
    if (value === this) {
      this.reject_(new TypeError("A Promise cannot resolve to itself"));
    } else if (value instanceof PolyfillPromise) {
      this.settleSameAsPromise_(value);
    } else {
      a: {
        switch(typeof value) {
          case "object":
            var JSCompiler_inline_result = value != null;
            break a;
          case "function":
            JSCompiler_inline_result = !0;
            break a;
          default:
            JSCompiler_inline_result = !1;
        }
      }
      JSCompiler_inline_result ? this.resolveToNonPromiseObj_(value) : this.fulfill_(value);
    }
  };
  PolyfillPromise.prototype.resolveToNonPromiseObj_ = function(obj) {
    var thenMethod = void 0;
    try {
      thenMethod = obj.then;
    } catch (error) {
      this.reject_(error);
      return;
    }
    typeof thenMethod == "function" ? this.settleSameAsThenable_(thenMethod, obj) : this.fulfill_(obj);
  };
  PolyfillPromise.prototype.reject_ = function(reason) {
    this.settle_(2, reason);
  };
  PolyfillPromise.prototype.fulfill_ = function(value) {
    this.settle_(1, value);
  };
  PolyfillPromise.prototype.settle_ = function(settledState, valueOrReason) {
    if (this.state_ != 0) {
      throw Error("Cannot settle(" + settledState + ", " + valueOrReason + "): Promise already settled in state" + this.state_);
    }
    this.state_ = settledState;
    this.result_ = valueOrReason;
    this.state_ === 2 && this.scheduleUnhandledRejectionCheck_();
    this.executeOnSettledCallbacks_();
  };
  PolyfillPromise.prototype.scheduleUnhandledRejectionCheck_ = function() {
    var self = this;
    nativeSetTimeout(function() {
      if (self.notifyUnhandledRejection_()) {
        var nativeConsole = $jscomp.global.console;
        typeof nativeConsole !== "undefined" && nativeConsole.error(self.result_);
      }
    }, 1);
  };
  PolyfillPromise.prototype.notifyUnhandledRejection_ = function() {
    if (this.isRejectionHandled_) {
      return !1;
    }
    var NativeCustomEvent = $jscomp.global.CustomEvent, NativeEvent = $jscomp.global.Event, nativeDispatchEvent = $jscomp.global.dispatchEvent;
    if (typeof nativeDispatchEvent === "undefined") {
      return !0;
    }
    if (typeof NativeCustomEvent === "function") {
      var event = new NativeCustomEvent("unhandledrejection", {cancelable:!0});
    } else {
      typeof NativeEvent === "function" ? event = new NativeEvent("unhandledrejection", {cancelable:!0}) : (event = $jscomp.global.document.createEvent("CustomEvent"), event.initCustomEvent("unhandledrejection", !1, !0, event));
    }
    event.promise = this;
    event.reason = this.result_;
    return nativeDispatchEvent(event);
  };
  PolyfillPromise.prototype.executeOnSettledCallbacks_ = function() {
    if (this.onSettledCallbacks_ != null) {
      for (var i = 0; i < this.onSettledCallbacks_.length; ++i) {
        asyncExecutor.asyncExecute(this.onSettledCallbacks_[i]);
      }
      this.onSettledCallbacks_ = null;
    }
  };
  var asyncExecutor = new AsyncExecutor();
  PolyfillPromise.prototype.settleSameAsPromise_ = function(promise) {
    var methods = this.createResolveAndReject_();
    promise.callWhenSettled_(methods.resolve, methods.reject);
  };
  PolyfillPromise.prototype.settleSameAsThenable_ = function(thenMethod, thenable) {
    var methods = this.createResolveAndReject_();
    try {
      thenMethod.call(thenable, methods.resolve, methods.reject);
    } catch (error) {
      methods.reject(error);
    }
  };
  PolyfillPromise.prototype.then = function(onFulfilled, onRejected) {
    function createCallback(paramF, defaultF) {
      return typeof paramF == "function" ? function(x) {
        try {
          resolveChild(paramF(x));
        } catch (error) {
          rejectChild(error);
        }
      } : defaultF;
    }
    var resolveChild, rejectChild, childPromise = new PolyfillPromise(function(resolve, reject) {
      resolveChild = resolve;
      rejectChild = reject;
    });
    this.callWhenSettled_(createCallback(onFulfilled, resolveChild), createCallback(onRejected, rejectChild));
    return childPromise;
  };
  PolyfillPromise.prototype["catch"] = function(onRejected) {
    return this.then(void 0, onRejected);
  };
  PolyfillPromise.prototype.callWhenSettled_ = function(onFulfilled, onRejected) {
    function callback() {
      switch(thisPromise.state_) {
        case 1:
          onFulfilled(thisPromise.result_);
          break;
        case 2:
          onRejected(thisPromise.result_);
          break;
        default:
          throw Error("Unexpected state: " + thisPromise.state_);
      }
    }
    var thisPromise = this;
    this.onSettledCallbacks_ == null ? asyncExecutor.asyncExecute(callback) : this.onSettledCallbacks_.push(callback);
    this.isRejectionHandled_ = !0;
  };
  PolyfillPromise.resolve = resolvingPromise;
  PolyfillPromise.reject = function(opt_reason) {
    return new PolyfillPromise(function(resolve, reject) {
      reject(opt_reason);
    });
  };
  PolyfillPromise.race = function(thenablesOrValues) {
    return new PolyfillPromise(function(resolve, reject) {
      for (var iterator = $jscomp.makeIterator(thenablesOrValues), iterRec = iterator.next(); !iterRec.done; iterRec = iterator.next()) {
        resolvingPromise(iterRec.value).callWhenSettled_(resolve, reject);
      }
    });
  };
  PolyfillPromise.all = function(thenablesOrValues) {
    var iterator = $jscomp.makeIterator(thenablesOrValues), iterRec = iterator.next();
    return iterRec.done ? resolvingPromise([]) : new PolyfillPromise(function(resolveAll, rejectAll) {
      function onFulfilled(i) {
        return function(ithResult) {
          resultsArray[i] = ithResult;
          unresolvedCount--;
          unresolvedCount == 0 && resolveAll(resultsArray);
        };
      }
      var resultsArray = [], unresolvedCount = 0;
      do {
        resultsArray.push(void 0), unresolvedCount++, resolvingPromise(iterRec.value).callWhenSettled_(onFulfilled(resultsArray.length - 1), rejectAll), iterRec = iterator.next();
      } while (!iterRec.done);
    });
  };
  return PolyfillPromise;
}, "es6", "es3");
$jscomp.objectCreate = $jscomp.ASSUME_ES5 || typeof Object.create == "function" ? Object.create : function(prototype) {
  var ctor = function() {
  };
  ctor.prototype = prototype;
  return new ctor();
};
$jscomp.underscoreProtoCanBeSet = function() {
  var x = {a:!0}, y = {};
  try {
    return y.__proto__ = x, y.a;
  } catch (e) {
  }
  return !1;
};
$jscomp.setPrototypeOf = $jscomp.ASSUME_ES6 || $jscomp.TRUST_ES6_POLYFILLS && typeof Object.setPrototypeOf == "function" ? Object.setPrototypeOf : $jscomp.underscoreProtoCanBeSet() ? function(target, proto) {
  target.__proto__ = proto;
  if (target.__proto__ !== proto) {
    throw new TypeError(target + " is not extensible");
  }
  return target;
} : null;
$jscomp.inherits = function(childCtor, parentCtor) {
  childCtor.prototype = $jscomp.objectCreate(parentCtor.prototype);
  childCtor.prototype.constructor = childCtor;
  if ($jscomp.ASSUME_ES6 || $jscomp.setPrototypeOf) {
    var setPrototypeOf = $jscomp.setPrototypeOf;
    setPrototypeOf(childCtor, parentCtor);
  } else {
    for (var p in parentCtor) {
      if (p != "prototype") {
        if (Object.defineProperties) {
          var descriptor = Object.getOwnPropertyDescriptor(parentCtor, p);
          descriptor && Object.defineProperty(childCtor, p, descriptor);
        } else {
          childCtor[p] = parentCtor[p];
        }
      }
    }
  }
  childCtor.superClass_ = parentCtor.prototype;
};
$jscomp.polyfill("AggregateError", function(orig) {
  if (orig) {
    return orig;
  }
  var polyfill = function(errors, message) {
    var $jscomp$tmp$error = Error(message);
    "stack" in $jscomp$tmp$error && (this.stack = $jscomp$tmp$error.stack);
    this.errors = errors;
    this.message = $jscomp$tmp$error.message;
  };
  $jscomp.inherits(polyfill, Error);
  polyfill.prototype.name = "AggregateError";
  return polyfill;
}, "es_2021", "es3");
$jscomp.polyfill("Array.from", function(orig) {
  return orig ? orig : function(arrayLike, opt_mapFn, opt_thisArg) {
    opt_mapFn = opt_mapFn != null ? opt_mapFn : function(x) {
      return x;
    };
    var result = [], iteratorFunction = typeof Symbol != "undefined" && Symbol.iterator && arrayLike[Symbol.iterator];
    if (typeof iteratorFunction == "function") {
      arrayLike = iteratorFunction.call(arrayLike);
      for (var next, k = 0; !(next = arrayLike.next()).done;) {
        result.push(opt_mapFn.call(opt_thisArg, next.value, k++));
      }
    } else {
      for (var len = arrayLike.length, i = 0; i < len; i++) {
        result.push(opt_mapFn.call(opt_thisArg, arrayLike[i], i));
      }
    }
    return result;
  };
}, "es6", "es3");
$jscomp.polyfill("Promise.any", function(orig) {
  return orig ? orig : function(thenablesOrValues) {
    thenablesOrValues instanceof Array || (thenablesOrValues = Array.from(thenablesOrValues));
    return Promise.all(thenablesOrValues.map(function(p) {
      return Promise.resolve(p).then(function(val) {
        throw val;
      }, function(err) {
        return err;
      });
    })).then(function(errors) {
      throw new AggregateError(errors, "All promises were rejected");
    }, function(val) {
      return val;
    });
  };
}, "es_2021", "es3");
$jscomp.polyfill("String.prototype.replaceAll", function(orig) {
  return orig ? orig : function(searchValue, replacement) {
    if (searchValue instanceof RegExp && !searchValue.global) {
      throw new TypeError("String.prototype.replaceAll called with a non-global RegExp argument.");
    }
    return searchValue instanceof RegExp ? this.replace(searchValue, replacement) : this.replace(new RegExp(String(searchValue).replace(/([-()\[\]{}+?*.$\^|,:#<!\\])/g, "\\$1").replace(/\x08/g, "\\x08"), "g"), replacement);
  };
}, "es_2021", "es3");
$jscomp.polyfill("Array.of", function(orig) {
  return orig ? orig : function(var_args) {
    return Array.from(arguments);
  };
}, "es6", "es3");
$jscomp.polyfill("Array.prototype.copyWithin", function(orig) {
  function toInteger(arg) {
    var n = Number(arg);
    return n === Infinity || n === -Infinity ? n : n | 0;
  }
  return orig ? orig : function(target, start, opt_end) {
    var len = this.length;
    target = toInteger(target);
    start = toInteger(start);
    var end = opt_end === void 0 ? len : toInteger(opt_end), to = target < 0 ? Math.max(len + target, 0) : Math.min(target, len), from = start < 0 ? Math.max(len + start, 0) : Math.min(start, len), final = end < 0 ? Math.max(len + end, 0) : Math.min(end, len);
    if (to < from) {
      for (; from < final;) {
        from in this ? this[to++] = this[from++] : (delete this[to++], from++);
      }
    } else {
      for (final = Math.min(final, len + from - to), to += final - from; final > from;) {
        --final in this ? this[--to] = this[final] : delete this[--to];
      }
    }
    return this;
  };
}, "es6", "es3");
$jscomp.initSymbol = function() {
};
$jscomp.polyfill("Symbol", function(orig) {
  if (orig) {
    return orig;
  }
  var SymbolClass = function(id, opt_description) {
    this.$jscomp$symbol$id_ = id;
    $jscomp.defineProperty(this, "description", {configurable:!0, writable:!0, value:opt_description});
  };
  SymbolClass.prototype.toString = function() {
    return this.$jscomp$symbol$id_;
  };
  var SYMBOL_PREFIX = "jscomp_symbol_" + (Math.random() * 1E9 >>> 0) + "_", counter = 0, symbolPolyfill = function(opt_description) {
    if (this instanceof symbolPolyfill) {
      throw new TypeError("Symbol is not a constructor");
    }
    return new SymbolClass(SYMBOL_PREFIX + (opt_description || "") + "_" + counter++, opt_description);
  };
  return symbolPolyfill;
}, "es6", "es3");
$jscomp.polyfill("Symbol.iterator", function(orig) {
  if (orig) {
    return orig;
  }
  for (var symbolIterator = Symbol("Symbol.iterator"), arrayLikes = "Array Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array Float32Array Float64Array".split(" "), i = 0; i < arrayLikes.length; i++) {
    var ArrayLikeCtor = $jscomp.global[arrayLikes[i]];
    typeof ArrayLikeCtor === "function" && typeof ArrayLikeCtor.prototype[symbolIterator] != "function" && $jscomp.defineProperty(ArrayLikeCtor.prototype, symbolIterator, {configurable:!0, writable:!0, value:function() {
      return $jscomp.iteratorPrototype($jscomp.arrayIteratorImpl(this));
    }});
  }
  return symbolIterator;
}, "es6", "es3");
$jscomp.polyfill("Symbol.asyncIterator", function(orig) {
  return orig ? orig : Symbol("Symbol.asyncIterator");
}, "es9", "es3");
$jscomp.polyfill("Symbol.toStringTag", function(orig) {
  return orig ? orig : Symbol("Symbol.toStringTag");
}, "es6", "es3");
$jscomp.iteratorPrototype = function(next) {
  var iterator = {next:next};
  iterator[Symbol.iterator] = function() {
    return this;
  };
  return iterator;
};
$jscomp.iteratorFromArray = function(array, transform) {
  if ($jscomp.ASSUME_ES6) {
    return array[Symbol.iterator]();
  }
  array instanceof String && (array += "");
  var i = 0, done = !1, iter = {next:function() {
    if (!done && i < array.length) {
      var index = i++;
      return {value:transform(index, array[index]), done:!1};
    }
    done = !0;
    return {done:!0, value:void 0};
  }};
  iter[Symbol.iterator] = function() {
    return iter;
  };
  return iter;
};
$jscomp.polyfill("Array.prototype.entries", function(orig) {
  return orig ? orig : function() {
    return $jscomp.iteratorFromArray(this, function(i, v) {
      return [i, v];
    });
  };
}, "es6", "es3");
$jscomp.polyfill("Array.prototype.fill", function(orig) {
  return orig ? orig : function(value, opt_start, opt_end) {
    var length = this.length || 0;
    opt_start < 0 && (opt_start = Math.max(0, length + opt_start));
    if (opt_end == null || opt_end > length) {
      opt_end = length;
    }
    opt_end = Number(opt_end);
    opt_end < 0 && (opt_end = Math.max(0, length + opt_end));
    for (var i = Number(opt_start || 0); i < opt_end; i++) {
      this[i] = value;
    }
    return this;
  };
}, "es6", "es3");
$jscomp.findInternal = function(array, callback, thisArg) {
  array instanceof String && (array = String(array));
  for (var len = array.length, i = 0; i < len; i++) {
    var value = array[i];
    if (callback.call(thisArg, value, i, array)) {
      return {i:i, v:value};
    }
  }
  return {i:-1, v:void 0};
};
$jscomp.polyfill("Array.prototype.find", function(orig) {
  return orig ? orig : function(callback, opt_thisArg) {
    return $jscomp.findInternal(this, callback, opt_thisArg).v;
  };
}, "es6", "es3");
$jscomp.polyfill("Array.prototype.findIndex", function(orig) {
  return orig ? orig : function(callback, opt_thisArg) {
    return $jscomp.findInternal(this, callback, opt_thisArg).i;
  };
}, "es6", "es3");
$jscomp.polyfill("Array.prototype.keys", function(orig) {
  return orig ? orig : function() {
    return $jscomp.iteratorFromArray(this, function(i) {
      return i;
    });
  };
}, "es6", "es3");
$jscomp.typedArrayCopyWithin = function(orig) {
  return orig ? orig : Array.prototype.copyWithin;
};
$jscomp.polyfill("Int8Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Uint8Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Uint8ClampedArray.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Int16Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Uint16Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Int32Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Uint32Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Float32Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.polyfill("Float64Array.prototype.copyWithin", $jscomp.typedArrayCopyWithin, "es6", "es5");
$jscomp.typedArrayFill = function(orig) {
  return orig ? orig : Array.prototype.fill;
};
$jscomp.polyfill("Int8Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Uint8Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Uint8ClampedArray.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Int16Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Uint16Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Int32Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Uint32Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Float32Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.polyfill("Float64Array.prototype.fill", $jscomp.typedArrayFill, "es6", "es5");
$jscomp.checkEs6ConformanceViaProxy = function() {
  try {
    var proxied = {}, proxy = Object.create(new $jscomp.global.Proxy(proxied, {get:function(target, key, receiver) {
      return target == proxied && key == "q" && receiver == proxy;
    }}));
    return proxy.q === !0;
  } catch (err) {
    return !1;
  }
};
$jscomp.USE_PROXY_FOR_ES6_CONFORMANCE_CHECKS = !1;
$jscomp.ES6_CONFORMANCE = $jscomp.USE_PROXY_FOR_ES6_CONFORMANCE_CHECKS && $jscomp.checkEs6ConformanceViaProxy();
$jscomp.owns = function(obj, prop) {
  return Object.prototype.hasOwnProperty.call(obj, prop);
};
$jscomp.polyfill("WeakMap", function(NativeWeakMap) {
  function isConformant() {
    if (!NativeWeakMap || !Object.seal) {
      return !1;
    }
    try {
      var x = Object.seal({}), y = Object.seal({}), map = new NativeWeakMap([[x, 2], [y, 3]]);
      if (map.get(x) != 2 || map.get(y) != 3) {
        return !1;
      }
      map["delete"](x);
      map.set(y, 4);
      return !map.has(x) && map.get(y) == 4;
    } catch (err) {
      return !1;
    }
  }
  function WeakMapMembership() {
  }
  function isValidKey(key) {
    var type = typeof key;
    return type === "object" && key !== null || type === "function";
  }
  function insert(target) {
    if (!$jscomp.owns(target, prop)) {
      var obj = new WeakMapMembership();
      $jscomp.defineProperty(target, prop, {value:obj});
    }
  }
  function patch(name) {
    if (!$jscomp.ISOLATE_POLYFILLS) {
      var prev = Object[name];
      prev && (Object[name] = function(target) {
        if (target instanceof WeakMapMembership) {
          return target;
        }
        Object.isExtensible(target) && insert(target);
        return prev(target);
      });
    }
  }
  if ($jscomp.USE_PROXY_FOR_ES6_CONFORMANCE_CHECKS) {
    if (NativeWeakMap && $jscomp.ES6_CONFORMANCE) {
      return NativeWeakMap;
    }
  } else {
    if (isConformant()) {
      return NativeWeakMap;
    }
  }
  var prop = "$jscomp_hidden_" + Math.random();
  patch("freeze");
  patch("preventExtensions");
  patch("seal");
  var index = 0, PolyfillWeakMap = function(opt_iterable) {
    this.id_ = (index += Math.random() + 1).toString();
    if (opt_iterable) {
      for (var iter = $jscomp.makeIterator(opt_iterable), entry; !(entry = iter.next()).done;) {
        var item = entry.value;
        this.set(item[0], item[1]);
      }
    }
  };
  PolyfillWeakMap.prototype.set = function(key, value) {
    if (!isValidKey(key)) {
      throw Error("Invalid WeakMap key");
    }
    insert(key);
    if (!$jscomp.owns(key, prop)) {
      throw Error("WeakMap key fail: " + key);
    }
    key[prop][this.id_] = value;
    return this;
  };
  PolyfillWeakMap.prototype.get = function(key) {
    return isValidKey(key) && $jscomp.owns(key, prop) ? key[prop][this.id_] : void 0;
  };
  PolyfillWeakMap.prototype.has = function(key) {
    return isValidKey(key) && $jscomp.owns(key, prop) && $jscomp.owns(key[prop], this.id_);
  };
  PolyfillWeakMap.prototype["delete"] = function(key) {
    return isValidKey(key) && $jscomp.owns(key, prop) && $jscomp.owns(key[prop], this.id_) ? delete key[prop][this.id_] : !1;
  };
  return PolyfillWeakMap;
}, "es6", "es3");
$jscomp.MapEntry = function() {
};
$jscomp.polyfill("Map", function(NativeMap) {
  function isConformant() {
    if ($jscomp.ASSUME_NO_NATIVE_MAP || !NativeMap || typeof NativeMap != "function" || !NativeMap.prototype.entries || typeof Object.seal != "function") {
      return !1;
    }
    try {
      var key = Object.seal({x:4}), map = new NativeMap($jscomp.makeIterator([[key, "s"]]));
      if (map.get(key) != "s" || map.size != 1 || map.get({x:4}) || map.set({x:4}, "t") != map || map.size != 2) {
        return !1;
      }
      var iter = map.entries(), item = iter.next();
      if (item.done || item.value[0] != key || item.value[1] != "s") {
        return !1;
      }
      item = iter.next();
      return item.done || item.value[0].x != 4 || item.value[1] != "t" || !iter.next().done ? !1 : !0;
    } catch (err) {
      return !1;
    }
  }
  if ($jscomp.USE_PROXY_FOR_ES6_CONFORMANCE_CHECKS) {
    if (NativeMap && $jscomp.ES6_CONFORMANCE) {
      return NativeMap;
    }
  } else {
    if (isConformant()) {
      return NativeMap;
    }
  }
  var idMap = new WeakMap(), PolyfillMap = function(opt_iterable) {
    this[0] = {};
    this[1] = createHead();
    this.size = 0;
    if (opt_iterable) {
      for (var iter = $jscomp.makeIterator(opt_iterable), entry; !(entry = iter.next()).done;) {
        var item = entry.value;
        this.set(item[0], item[1]);
      }
    }
  };
  PolyfillMap.prototype.set = function(key, value) {
    key = key === 0 ? 0 : key;
    var r = maybeGetEntry(this, key);
    r.list || (r.list = this[0][r.id] = []);
    r.entry ? r.entry.value = value : (r.entry = {next:this[1], previous:this[1].previous, head:this[1], key:key, value:value}, r.list.push(r.entry), this[1].previous.next = r.entry, this[1].previous = r.entry, this.size++);
    return this;
  };
  PolyfillMap.prototype["delete"] = function(key) {
    var r = maybeGetEntry(this, key);
    return r.entry && r.list ? (r.list.splice(r.index, 1), r.list.length || delete this[0][r.id], r.entry.previous.next = r.entry.next, r.entry.next.previous = r.entry.previous, r.entry.head = null, this.size--, !0) : !1;
  };
  PolyfillMap.prototype.clear = function() {
    this[0] = {};
    this[1] = this[1].previous = createHead();
    this.size = 0;
  };
  PolyfillMap.prototype.has = function(key) {
    return !!maybeGetEntry(this, key).entry;
  };
  PolyfillMap.prototype.get = function(key) {
    var entry = maybeGetEntry(this, key).entry;
    return entry && entry.value;
  };
  PolyfillMap.prototype.entries = function() {
    return makeIterator(this, function(entry) {
      return [entry.key, entry.value];
    });
  };
  PolyfillMap.prototype.keys = function() {
    return makeIterator(this, function(entry) {
      return entry.key;
    });
  };
  PolyfillMap.prototype.values = function() {
    return makeIterator(this, function(entry) {
      return entry.value;
    });
  };
  PolyfillMap.prototype.forEach = function(callback, opt_thisArg) {
    for (var iter = this.entries(), item; !(item = iter.next()).done;) {
      var entry = item.value;
      callback.call(opt_thisArg, entry[1], entry[0], this);
    }
  };
  PolyfillMap.prototype[Symbol.iterator] = PolyfillMap.prototype.entries;
  var maybeGetEntry = function(map, key) {
    var type = key && typeof key;
    if (type == "object" || type == "function") {
      if (idMap.has(key)) {
        var id = idMap.get(key);
      } else {
        var id$jscomp$0 = "" + ++mapIndex;
        idMap.set(key, id$jscomp$0);
        id = id$jscomp$0;
      }
    } else {
      id = "p_" + key;
    }
    var list = map[0][id];
    if (list && $jscomp.owns(map[0], id)) {
      for (var index = 0; index < list.length; index++) {
        var entry = list[index];
        if (key !== key && entry.key !== entry.key || key === entry.key) {
          return {id:id, list:list, index:index, entry:entry};
        }
      }
    }
    return {id:id, list:list, index:-1, entry:void 0};
  }, makeIterator = function(map, func) {
    var entry = map[1];
    return $jscomp.iteratorPrototype(function() {
      if (entry) {
        for (; entry.head != map[1];) {
          entry = entry.previous;
        }
        for (; entry.next != entry.head;) {
          return entry = entry.next, {done:!1, value:func(entry)};
        }
        entry = null;
      }
      return {done:!0, value:void 0};
    });
  }, createHead = function() {
    var head = {};
    return head.previous = head.next = head.head = head;
  }, mapIndex = 0;
  return PolyfillMap;
}, "es6", "es3");
$jscomp.polyfill("Math.acosh", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    return Math.log(x + Math.sqrt(x * x - 1));
  };
}, "es6", "es3");
$jscomp.polyfill("Math.asinh", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    if (x === 0) {
      return x;
    }
    var y = Math.log(Math.abs(x) + Math.sqrt(x * x + 1));
    return x < 0 ? -y : y;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.log1p", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    if (x < .25 && x > -.25) {
      for (var y = x, d = 1, z = x, zPrev = 0, s = 1; zPrev != z;) {
        y *= x, s *= -1, z = (zPrev = z) + s * y / ++d;
      }
      return z;
    }
    return Math.log(1 + x);
  };
}, "es6", "es3");
$jscomp.polyfill("Math.atanh", function(orig) {
  if (orig) {
    return orig;
  }
  var log1p = Math.log1p;
  return function(x) {
    x = Number(x);
    return (log1p(x) - log1p(-x)) / 2;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.cbrt", function(orig) {
  return orig ? orig : function(x) {
    if (x === 0) {
      return x;
    }
    x = Number(x);
    var y = Math.pow(Math.abs(x), 1 / 3);
    return x < 0 ? -y : y;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.clz32", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x) >>> 0;
    if (x === 0) {
      return 32;
    }
    var result = 0;
    (x & 4294901760) === 0 && (x <<= 16, result += 16);
    (x & 4278190080) === 0 && (x <<= 8, result += 8);
    (x & 4026531840) === 0 && (x <<= 4, result += 4);
    (x & 3221225472) === 0 && (x <<= 2, result += 2);
    (x & 2147483648) === 0 && result++;
    return result;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.cosh", function(orig) {
  if (orig) {
    return orig;
  }
  var exp = Math.exp;
  return function(x) {
    x = Number(x);
    return (exp(x) + exp(-x)) / 2;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.expm1", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    if (x < .25 && x > -.25) {
      for (var y = x, d = 1, z = x, zPrev = 0; zPrev != z;) {
        y *= x / ++d, z = (zPrev = z) + y;
      }
      return z;
    }
    return Math.exp(x) - 1;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.fround", function(orig) {
  if (orig) {
    return orig;
  }
  if (!$jscomp.ASSUME_ES5 && typeof Float32Array !== "function") {
    return function(arg) {
      return arg;
    };
  }
  var arr = new Float32Array(1);
  return function(arg) {
    arr[0] = arg;
    return arr[0];
  };
}, "es6", "es3");
$jscomp.polyfill("Math.hypot", function(orig) {
  return orig ? orig : function(var_args) {
    if (arguments.length < 2) {
      return arguments.length ? Math.abs(arguments[0]) : 0;
    }
    var i, sum, max;
    for (i = max = 0; i < arguments.length; i++) {
      max = Math.max(max, Math.abs(arguments[i]));
    }
    if (max > 1E100 || max < 1E-100) {
      if (!max) {
        return max;
      }
      for (i = sum = 0; i < arguments.length; i++) {
        var z = Number(arguments[i]) / max;
        sum += z * z;
      }
      return Math.sqrt(sum) * max;
    }
    for (i = sum = 0; i < arguments.length; i++) {
      z = Number(arguments[i]), sum += z * z;
    }
    return Math.sqrt(sum);
  };
}, "es6", "es3");
$jscomp.polyfill("Math.imul", function(orig) {
  return orig ? orig : function(a, b) {
    a = Number(a);
    b = Number(b);
    var al = a & 65535, bl = b & 65535;
    return al * bl + ((a >>> 16 & 65535) * bl + al * (b >>> 16 & 65535) << 16 >>> 0) | 0;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.log10", function(orig) {
  return orig ? orig : function(x) {
    return Math.log(x) / Math.LN10;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.log2", function(orig) {
  return orig ? orig : function(x) {
    return Math.log(x) / Math.LN2;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.sign", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    return x === 0 || isNaN(x) ? x : x > 0 ? 1 : -1;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.sinh", function(orig) {
  if (orig) {
    return orig;
  }
  var exp = Math.exp;
  return function(x) {
    x = Number(x);
    return x === 0 ? x : (exp(x) - exp(-x)) / 2;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.tanh", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    if (x === 0) {
      return x;
    }
    var y = Math.exp(-2 * Math.abs(x)), z = (1 - y) / (1 + y);
    return x < 0 ? -z : z;
  };
}, "es6", "es3");
$jscomp.polyfill("Math.trunc", function(orig) {
  return orig ? orig : function(x) {
    x = Number(x);
    if (isNaN(x) || x === Infinity || x === -Infinity || x === 0) {
      return x;
    }
    var y = Math.floor(Math.abs(x));
    return x < 0 ? -y : y;
  };
}, "es6", "es3");
$jscomp.polyfill("Number.EPSILON", function(orig) {
  return 2.220446049250313E-16;
}, "es6", "es3");
$jscomp.polyfill("Number.MAX_SAFE_INTEGER", function() {
  return 9007199254740991;
}, "es6", "es3");
$jscomp.polyfill("Number.MIN_SAFE_INTEGER", function() {
  return -9007199254740991;
}, "es6", "es3");
$jscomp.polyfill("Number.isFinite", function(orig) {
  return orig ? orig : function(x) {
    return typeof x !== "number" ? !1 : !isNaN(x) && x !== Infinity && x !== -Infinity;
  };
}, "es6", "es3");
$jscomp.polyfill("Number.isInteger", function(orig) {
  return orig ? orig : function(x) {
    return Number.isFinite(x) ? x === Math.floor(x) : !1;
  };
}, "es6", "es3");
$jscomp.polyfill("Number.isNaN", function(orig) {
  return orig ? orig : function(x) {
    return typeof x === "number" && isNaN(x);
  };
}, "es6", "es3");
$jscomp.polyfill("Number.isSafeInteger", function(orig) {
  return orig ? orig : function(x) {
    return Number.isInteger(x) && Math.abs(x) <= Number.MAX_SAFE_INTEGER;
  };
}, "es6", "es3");
$jscomp.polyfill("Number.parseFloat", function(orig) {
  return orig || parseFloat;
}, "es6", "es3");
$jscomp.polyfill("Number.parseInt", function(orig) {
  return orig || parseInt;
}, "es6", "es3");
$jscomp.toObject = function(x) {
  if (x == null) {
    throw new TypeError("No nullish arg");
  }
  return Object(x);
};
$jscomp.assign = $jscomp.ASSUME_ES6 || $jscomp.TRUST_ES6_POLYFILLS && typeof Object.assign == "function" ? Object.assign : function(target, var_args) {
  target = $jscomp.toObject(target);
  for (var i = 1; i < arguments.length; i++) {
    var source = arguments[i];
    if (source) {
      for (var key in source) {
        $jscomp.owns(source, key) && (target[key] = source[key]);
      }
    }
  }
  return target;
};
$jscomp.polyfill("Object.assign", function(orig) {
  return orig || $jscomp.assign;
}, "es6", "es3");
$jscomp.polyfill("Object.getOwnPropertySymbols", function(orig) {
  return orig ? orig : function() {
    return [];
  };
}, "es6", "es5");
$jscomp.polyfill("Object.is", function(orig) {
  return orig ? orig : function(left, right) {
    return left === right ? left !== 0 || 1 / left === 1 / right : left !== left && right !== right;
  };
}, "es6", "es3");
$jscomp.polyfill("Object.setPrototypeOf", function(orig) {
  return orig || $jscomp.setPrototypeOf;
}, "es6", "es5");
$jscomp.polyfill("Reflect", function(orig) {
  return orig ? orig : {};
}, "es6", "es3");
$jscomp.polyfill("Reflect.apply", function(orig) {
  if (orig) {
    return orig;
  }
  var apply = Function.prototype.apply;
  return function(target, thisArg, argList) {
    return apply.call(target, thisArg, argList);
  };
}, "es6", "es3");
$jscomp.getConstructImplementation = function() {
  function reflectConstructWorks() {
    function Base() {
    }
    new Base();
    Reflect.construct(Base, [], function() {
    });
    return new Base() instanceof Base;
  }
  if ($jscomp.TRUST_ES6_POLYFILLS && typeof Reflect != "undefined" && Reflect.construct) {
    if (reflectConstructWorks()) {
      return Reflect.construct;
    }
    var brokenConstruct = Reflect.construct;
    return function(target, argList, opt_newTarget) {
      var out = brokenConstruct(target, argList);
      opt_newTarget && Reflect.setPrototypeOf(out, opt_newTarget.prototype);
      return out;
    };
  }
  return function(target, argList, opt_newTarget) {
    opt_newTarget === void 0 && (opt_newTarget = target);
    var obj = $jscomp.objectCreate(opt_newTarget.prototype || Object.prototype);
    return Function.prototype.apply.call(target, obj, argList) || obj;
  };
};
$jscomp.construct = {valueOf:$jscomp.getConstructImplementation}.valueOf();
$jscomp.polyfill("Reflect.construct", function(orig) {
  return $jscomp.construct;
}, "es6", "es3");
$jscomp.polyfill("Reflect.defineProperty", function(orig) {
  return orig ? orig : function(target, propertyKey, attributes) {
    try {
      Object.defineProperty(target, propertyKey, attributes);
      var desc = Object.getOwnPropertyDescriptor(target, propertyKey);
      return desc ? desc.configurable === (attributes.configurable || !1) && desc.enumerable === (attributes.enumerable || !1) && ("value" in desc ? desc.value === attributes.value && desc.writable === (attributes.writable || !1) : desc.get === attributes.get && desc.set === attributes.set) : !1;
    } catch (err) {
      return !1;
    }
  };
}, "es6", "es5");
$jscomp.polyfill("Reflect.deleteProperty", function(orig) {
  return orig ? orig : function(target, propertyKey) {
    if (!$jscomp.owns(target, propertyKey)) {
      return !0;
    }
    try {
      return delete target[propertyKey];
    } catch (err) {
      return !1;
    }
  };
}, "es6", "es3");
$jscomp.polyfill("Reflect.getOwnPropertyDescriptor", function(orig) {
  return orig || Object.getOwnPropertyDescriptor;
}, "es6", "es5");
$jscomp.polyfill("Reflect.getPrototypeOf", function(orig) {
  return orig || Object.getPrototypeOf;
}, "es6", "es5");
$jscomp.findDescriptor = function(target, propertyKey) {
  for (var obj = target; obj;) {
    var property = Reflect.getOwnPropertyDescriptor(obj, propertyKey);
    if (property) {
      return property;
    }
    obj = Reflect.getPrototypeOf(obj);
  }
};
$jscomp.polyfill("Reflect.get", function(orig) {
  return orig ? orig : function(target, propertyKey, opt_receiver) {
    if (arguments.length <= 2) {
      return target[propertyKey];
    }
    var property = $jscomp.findDescriptor(target, propertyKey);
    if (property) {
      return property.get ? property.get.call(opt_receiver) : property.value;
    }
  };
}, "es6", "es5");
$jscomp.polyfill("Reflect.has", function(orig) {
  return orig ? orig : function(target, propertyKey) {
    return propertyKey in target;
  };
}, "es6", "es3");
$jscomp.polyfill("Reflect.isExtensible", function(orig) {
  return orig ? orig : $jscomp.ASSUME_ES5 || typeof Object.isExtensible == "function" ? Object.isExtensible : function() {
    return !0;
  };
}, "es6", "es3");
$jscomp.polyfill("Reflect.ownKeys", function(orig) {
  return orig ? orig : function(target) {
    for (var keys = [], names = Object.getOwnPropertyNames(target), symbols = Object.getOwnPropertySymbols(target), i = 0; i < names.length; i++) {
      (names[i].substring(0, 14) == "jscomp_symbol_" ? symbols : keys).push(names[i]);
    }
    return keys.concat(symbols);
  };
}, "es6", "es5");
$jscomp.polyfill("Reflect.preventExtensions", function(orig) {
  return orig ? orig : $jscomp.ASSUME_ES5 || typeof Object.preventExtensions == "function" ? function(target) {
    Object.preventExtensions(target);
    return !Object.isExtensible(target);
  } : function() {
    return !1;
  };
}, "es6", "es3");
$jscomp.polyfill("Reflect.set", function(orig) {
  return orig ? orig : function(target, propertyKey, value, opt_receiver) {
    var property = $jscomp.findDescriptor(target, propertyKey);
    return property ? property.set ? (property.set.call(arguments.length > 3 ? opt_receiver : target, value), !0) : property.writable && !Object.isFrozen(target) ? (target[propertyKey] = value, !0) : !1 : Reflect.isExtensible(target) ? (target[propertyKey] = value, !0) : !1;
  };
}, "es6", "es5");
$jscomp.polyfill("Reflect.setPrototypeOf", function(orig) {
  if (orig) {
    return orig;
  }
  if ($jscomp.setPrototypeOf) {
    var setPrototypeOf = $jscomp.setPrototypeOf;
    return function(target, proto) {
      try {
        return setPrototypeOf(target, proto), !0;
      } catch (e) {
        return !1;
      }
    };
  }
  return null;
}, "es6", "es5");
$jscomp.polyfill("Set", function(NativeSet) {
  function isConformant() {
    if ($jscomp.ASSUME_NO_NATIVE_SET || !NativeSet || typeof NativeSet != "function" || !NativeSet.prototype.entries || typeof Object.seal != "function") {
      return !1;
    }
    try {
      var value = Object.seal({x:4}), set = new NativeSet($jscomp.makeIterator([value]));
      if (!set.has(value) || set.size != 1 || set.add(value) != set || set.size != 1 || set.add({x:4}) != set || set.size != 2) {
        return !1;
      }
      var iter = set.entries(), item = iter.next();
      if (item.done || item.value[0] != value || item.value[1] != value) {
        return !1;
      }
      item = iter.next();
      return item.done || item.value[0] == value || item.value[0].x != 4 || item.value[1] != item.value[0] ? !1 : iter.next().done;
    } catch (err) {
      return !1;
    }
  }
  if ($jscomp.USE_PROXY_FOR_ES6_CONFORMANCE_CHECKS) {
    if (NativeSet && $jscomp.ES6_CONFORMANCE) {
      return NativeSet;
    }
  } else {
    if (isConformant()) {
      return NativeSet;
    }
  }
  var PolyfillSet = function(opt_iterable) {
    this.map_ = new Map();
    if (opt_iterable) {
      for (var iter = $jscomp.makeIterator(opt_iterable), entry; !(entry = iter.next()).done;) {
        this.add(entry.value);
      }
    }
    this.size = this.map_.size;
  };
  PolyfillSet.prototype.add = function(value) {
    value = value === 0 ? 0 : value;
    this.map_.set(value, value);
    this.size = this.map_.size;
    return this;
  };
  PolyfillSet.prototype["delete"] = function(value) {
    var result = this.map_["delete"](value);
    this.size = this.map_.size;
    return result;
  };
  PolyfillSet.prototype.clear = function() {
    this.map_.clear();
    this.size = 0;
  };
  PolyfillSet.prototype.has = function(value) {
    return this.map_.has(value);
  };
  PolyfillSet.prototype.entries = function() {
    return this.map_.entries();
  };
  PolyfillSet.prototype.values = function() {
    return this.map_.values();
  };
  PolyfillSet.prototype.keys = PolyfillSet.prototype.values;
  PolyfillSet.prototype[Symbol.iterator] = PolyfillSet.prototype.values;
  PolyfillSet.prototype.forEach = function(callback, opt_thisArg) {
    var set = this;
    this.map_.forEach(function(value) {
      return callback.call(opt_thisArg, value, value, set);
    });
  };
  return PolyfillSet;
}, "es6", "es3");
$jscomp.polyfill("String.fromCodePoint", function(orig) {
  return orig ? orig : function(var_args) {
    for (var result = "", i = 0; i < arguments.length; i++) {
      var code = Number(arguments[i]);
      if (code < 0 || code > 1114111 || code !== Math.floor(code)) {
        throw new RangeError("invalid_code_point " + code);
      }
      code <= 65535 ? result += String.fromCharCode(code) : (code -= 65536, result += String.fromCharCode(code >>> 10 & 1023 | 55296), result += String.fromCharCode(code & 1023 | 56320));
    }
    return result;
  };
}, "es6", "es3");
$jscomp.checkStringArgs = function(thisArg, arg, func) {
  if (thisArg == null) {
    throw new TypeError("The 'this' value for String.prototype." + func + " must not be null or undefined");
  }
  if (arg instanceof RegExp) {
    throw new TypeError("First argument to String.prototype." + func + " must not be a regular expression");
  }
  return thisArg + "";
};
$jscomp.polyfill("String.prototype.codePointAt", function(orig) {
  return orig ? orig : function(position) {
    var string = $jscomp.checkStringArgs(this, null, "codePointAt"), size = string.length;
    position = Number(position) || 0;
    if (position >= 0 && position < size) {
      position |= 0;
      var first = string.charCodeAt(position);
      if (first < 55296 || first > 56319 || position + 1 === size) {
        return first;
      }
      var second = string.charCodeAt(position + 1);
      return second < 56320 || second > 57343 ? first : (first - 55296) * 1024 + second + 9216;
    }
  };
}, "es6", "es3");
$jscomp.polyfill("String.prototype.endsWith", function(orig) {
  return orig ? orig : function(searchString, opt_position) {
    var string = $jscomp.checkStringArgs(this, searchString, "endsWith");
    searchString += "";
    opt_position === void 0 && (opt_position = string.length);
    for (var i = Math.max(0, Math.min(opt_position | 0, string.length)), j = searchString.length; j > 0 && i > 0;) {
      if (string[--i] != searchString[--j]) {
        return !1;
      }
    }
    return j <= 0;
  };
}, "es6", "es3");
$jscomp.polyfill("String.prototype.includes", function(orig) {
  return orig ? orig : function(searchString, opt_position) {
    return $jscomp.checkStringArgs(this, searchString, "includes").indexOf(searchString, opt_position || 0) !== -1;
  };
}, "es6", "es3");
$jscomp.polyfill("String.prototype.repeat", function(orig) {
  return orig ? orig : function(copies) {
    var string = $jscomp.checkStringArgs(this, null, "repeat");
    if (copies < 0 || copies > 1342177279) {
      throw new RangeError("Invalid count value");
    }
    copies |= 0;
    for (var result = ""; copies;) {
      if (copies & 1 && (result += string), copies >>>= 1) {
        string += string;
      }
    }
    return result;
  };
}, "es6", "es3");
$jscomp.polyfill("String.prototype.startsWith", function(orig) {
  return orig ? orig : function(searchString, opt_position) {
    var string = $jscomp.checkStringArgs(this, searchString, "startsWith");
    searchString += "";
    for (var strLen = string.length, searchLen = searchString.length, i = Math.max(0, Math.min(opt_position | 0, string.length)), j = 0; j < searchLen && i < strLen;) {
      if (string[i++] != searchString[j++]) {
        return !1;
      }
    }
    return j >= searchLen;
  };
}, "es6", "es3");
$jscomp.polyfill("String.raw", function(orig) {
  return orig ? orig : function(strings, var_args) {
    strings = $jscomp.toObject(strings);
    for (var raw = strings.raw, rawlen = raw.length, result = "", i = 0; i < rawlen; ++i) {
      result += raw[i], i + 1 < rawlen && i + 1 < arguments.length && (result += String(arguments[i + 1]));
    }
    return result;
  };
}, "es6", "es3");
$jscomp.polyfill("WeakSet", function(NativeWeakSet) {
  function isConformant() {
    if (!NativeWeakSet || !Object.seal) {
      return !1;
    }
    try {
      var x = Object.seal({}), y = Object.seal({}), set = new NativeWeakSet([x]);
      if (!set.has(x) || set.has(y)) {
        return !1;
      }
      set["delete"](x);
      set.add(y);
      return !set.has(x) && set.has(y);
    } catch (err) {
      return !1;
    }
  }
  if ($jscomp.USE_PROXY_FOR_ES6_CONFORMANCE_CHECKS) {
    if (NativeWeakSet && $jscomp.ES6_CONFORMANCE) {
      return NativeWeakSet;
    }
  } else {
    if (isConformant()) {
      return NativeWeakSet;
    }
  }
  var PolyfillWeakSet = function(opt_iterable) {
    this.map_ = new WeakMap();
    if (opt_iterable) {
      for (var iter = $jscomp.makeIterator(opt_iterable), entry; !(entry = iter.next()).done;) {
        this.add(entry.value);
      }
    }
  };
  PolyfillWeakSet.prototype.add = function(elem) {
    this.map_.set(elem, !0);
    return this;
  };
  PolyfillWeakSet.prototype.has = function(elem) {
    return this.map_.has(elem);
  };
  PolyfillWeakSet.prototype["delete"] = function(elem) {
    return this.map_["delete"](elem);
  };
  return PolyfillWeakSet;
}, "es6", "es3");
$jscomp.atMethod = function(index) {
  var indexValue = Math.trunc(index) || 0;
  indexValue < 0 && (indexValue += this.length);
  if (!(indexValue < 0 || indexValue >= this.length)) {
    return this[indexValue];
  }
};
$jscomp.polyfill("Array.prototype.at", function(orig) {
  return orig ? orig : $jscomp.atMethod;
}, "es_next", "es5");
$jscomp.findLastInternal = function(array, callback, thisArg) {
  array instanceof String && (array = String(array));
  for (var i = array.length - 1; i >= 0; i--) {
    var value = array[i];
    if (callback.call(thisArg, value, i, array)) {
      return {i:i, v:value};
    }
  }
  return {i:-1, v:void 0};
};
$jscomp.polyfill("Array.prototype.findLast", function(orig) {
  return orig ? orig : function(callback, opt_thisArg) {
    return $jscomp.findLastInternal(this, callback, opt_thisArg).v;
  };
}, "es_next", "es3");
$jscomp.polyfill("Array.prototype.findLastIndex", function(orig) {
  return orig ? orig : function(callback, opt_thisArg) {
    return $jscomp.findLastInternal(this, callback, opt_thisArg).i;
  };
}, "es_next", "es3");
$jscomp.polyfill("Symbol.dispose", function(orig) {
  return orig ? orig : Symbol("Symbol.dispose");
}, "es_next", "es3");
$jscomp.polyfill("Symbol.asyncDispose", function(orig) {
  return orig ? orig : Symbol("Symbol.asyncDispose");
}, "es_next", "es3");
$jscomp.polyfill("SuppressedError", function(orig) {
  function SuppressedError(error, suppressed, message) {
    if (!(this instanceof SuppressedError)) {
      return new SuppressedError(error, suppressed, message);
    }
    var tmpError = Error(message);
    "stack" in tmpError && (this.stack = tmpError.stack);
    this.message = tmpError.message;
    this.error = error;
    this.suppressed = suppressed;
  }
  if (orig) {
    return orig;
  }
  $jscomp.inherits(SuppressedError, Error);
  SuppressedError.prototype.name = "SuppressedError";
  return SuppressedError;
}, "es_next", "es3");
$jscomp.polyfill("AsyncDisposableStack", function(orig) {
  function AsyncDisposableStack() {
    this.stack_ = [];
    this.actuallyDisposed_ = !1;
  }
  if (orig) {
    return orig;
  }
  $jscomp.defineProperty(AsyncDisposableStack.prototype, "disposed", {configurable:!0, get:function() {
    return this.actuallyDisposed_;
  }});
  AsyncDisposableStack.prototype.disposeAsync = function() {
    if (this.disposed) {
      return Promise.resolve();
    }
    this.actuallyDisposed_ = !0;
    for (var errorEncountered = !1, err, result = Promise.resolve(), makeClosure = function(onDispose) {
      return function() {
        return onDispose();
      };
    }, i = this.stack_.length - 1; i >= 0; i--) {
      result = result.then(makeClosure(this.stack_[i]))["catch"](function(e) {
        errorEncountered ? err = new SuppressedError(e, err, "") : (errorEncountered = !0, err = e);
      });
    }
    this.stack_.length = 0;
    return result.then(function() {
      if (errorEncountered) {
        throw err;
      }
    });
  };
  AsyncDisposableStack.prototype[Symbol.asyncDispose] = AsyncDisposableStack.prototype.disposeAsync;
  AsyncDisposableStack.prototype.use = function(disposable) {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    if (disposable == null) {
      this.stack_.push(function() {
        return Promise.resolve();
      });
    } else if (disposable[Symbol.asyncDispose] != null && typeof disposable[Symbol.asyncDispose] === "function") {
      var disposeMethod = disposable[Symbol.asyncDispose];
      this.stack_.push(function() {
        return Promise.resolve().then(function() {
          return disposeMethod.call(disposable);
        });
      });
    } else if (typeof disposable[Symbol.dispose] === "function") {
      disposeMethod = disposable[Symbol.dispose], this.stack_.push(function() {
        return Promise.resolve().then(function() {
          disposeMethod.call(disposable);
        });
      });
    } else {
      throw new TypeError("Invalid Disposable");
    }
    return disposable;
  };
  AsyncDisposableStack.prototype.adopt = function(value, onDispose) {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    if (typeof onDispose !== "function") {
      throw new TypeError("Invalid Disposable");
    }
    this.stack_.push(function() {
      return Promise.resolve().then(function() {
        return onDispose.call(void 0, value);
      });
    });
    return value;
  };
  AsyncDisposableStack.prototype.defer = function(onDispose) {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    if (typeof onDispose !== "function") {
      throw new TypeError("Invalid Disposable");
    }
    this.stack_.push(onDispose.bind(void 0));
  };
  AsyncDisposableStack.prototype.move = function() {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    var newDisposableStack = new AsyncDisposableStack();
    newDisposableStack.stack_ = this.stack_;
    this.stack_ = [];
    this.actuallyDisposed_ = !0;
    return newDisposableStack;
  };
  return AsyncDisposableStack;
}, "es_next", "es5");
$jscomp.polyfill("DisposableStack", function(orig) {
  function DisposableStack() {
    this.stack_ = [];
    this.actuallyDisposed_ = !1;
  }
  if (orig) {
    return orig;
  }
  $jscomp.defineProperty(DisposableStack.prototype, "disposed", {configurable:!0, get:function() {
    return this.actuallyDisposed_;
  }});
  DisposableStack.prototype.dispose = function() {
    if (!this.disposed) {
      this.actuallyDisposed_ = !0;
      for (var errorEncountered = !1, err, i = this.stack_.length - 1; i >= 0; i--) {
        var onDispose = this.stack_[i];
        try {
          onDispose();
        } catch (e) {
          errorEncountered ? err = new SuppressedError(e, err, "") : (errorEncountered = !0, err = e);
        }
      }
      this.stack_.length = 0;
      if (errorEncountered) {
        throw err;
      }
    }
  };
  DisposableStack.prototype[Symbol.dispose] = DisposableStack.prototype.dispose;
  DisposableStack.prototype.use = function(disposable) {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    if (disposable === null || disposable === void 0) {
      return disposable;
    }
    var disposeMethod = disposable[Symbol.dispose];
    if (typeof disposeMethod !== "function") {
      throw new TypeError("Invalid Disposable");
    }
    var resource = disposeMethod.bind(disposable);
    this.stack_.push(resource);
    return disposable;
  };
  DisposableStack.prototype.adopt = function(value, onDispose) {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    if (typeof onDispose !== "function") {
      throw new TypeError("Invalid Disposable");
    }
    this.stack_.push(function() {
      onDispose.call(void 0, value);
    });
    return value;
  };
  DisposableStack.prototype.defer = function(onDispose) {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    if (typeof onDispose !== "function") {
      throw new TypeError("Invalid Disposable");
    }
    this.stack_.push(onDispose.bind(void 0));
  };
  DisposableStack.prototype.move = function() {
    if (this.disposed) {
      throw new ReferenceError("Forbidden after disposed.");
    }
    var newDisposableStack = new DisposableStack();
    newDisposableStack.stack_ = this.stack_;
    this.stack_ = [];
    this.actuallyDisposed_ = !0;
    return newDisposableStack;
  };
  return DisposableStack;
}, "es_next", "es5");
$jscomp.typedArrayAt = function(orig) {
  return orig ? orig : $jscomp.atMethod;
};
$jscomp.polyfill("Int8Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Uint8Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Uint8ClampedArray.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Int16Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Uint16Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Int32Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Uint32Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Float32Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.polyfill("Float64Array.prototype.at", $jscomp.typedArrayAt, "es_next", "es5");
$jscomp.typedArrayFindLast = function(orig) {
  return orig ? orig : function(callback, opt_thisArg) {
    return $jscomp.findLastInternal(this, callback, opt_thisArg).v;
  };
};
$jscomp.polyfill("Int8Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Uint8Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Uint8ClampedArray.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Int16Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Uint16Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Int32Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Uint32Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Float32Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.polyfill("Float64Array.prototype.findLast", $jscomp.typedArrayFindLast, "es_next", "es5");
$jscomp.typedArrayFindLastIndex = function(orig) {
  return orig ? orig : function(callback, opt_thisArg) {
    return $jscomp.findLastInternal(this, callback, opt_thisArg).i;
  };
};
$jscomp.polyfill("Int8Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Uint8Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Uint8ClampedArray.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Int16Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Uint16Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Int32Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Uint32Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Float32Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Float64Array.prototype.findLastIndex", $jscomp.typedArrayFindLastIndex, "es_next", "es5");
$jscomp.polyfill("Object.hasOwn", function(orig) {
  return orig ? orig : function(object, property) {
    return Object.prototype.hasOwnProperty.call(object, property);
  };
}, "es_next", "es3");
$jscomp.polyfill("Promise.withResolvers", function(orig) {
  return orig ? orig : function() {
    var resolve, reject;
    return {promise:new Promise(function(res, rej) {
      resolve = res;
      reject = rej;
    }), resolve:resolve, reject:reject};
  };
}, "es_next", "es3");
$jscomp.polyfill("Set.prototype.union", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    for (var resultSet = new Set(this), iterator = $jscomp.checkIsValidIterator(other.keys()), next = iterator.next(); !next.done;) {
      resultSet.add(next.value), next = iterator.next();
    }
    return resultSet;
  };
}, "es_next", "es6");
$jscomp.polyfill("Set.prototype.difference", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    for (var sets = $jscomp.getSmallerAndLargerSets(this, other), resultSet = new Set(this), smallerSetIterator = sets.smallerSetIterator, largerSet = sets.largerSet, next = smallerSetIterator.next(); !next.done;) {
      largerSet.has(next.value) && resultSet["delete"](next.value), next = smallerSetIterator.next();
    }
    return resultSet;
  };
}, "es_next", "es6");
$jscomp.polyfill("Set.prototype.symmetricDifference", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    for (var resultSet = new Set(this), iterator = $jscomp.checkIsValidIterator(other.keys()), next = iterator.next(); !next.done;) {
      this.has(next.value) ? resultSet["delete"](next.value) : resultSet.add(next.value), next = iterator.next();
    }
    return resultSet;
  };
}, "es_next", "es6");
$jscomp.polyfill("Set.prototype.intersection", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    for (var resultSet = new Set(), sets = $jscomp.getSmallerAndLargerSets(this, other), smallerSetIterator = sets.smallerSetIterator, largerSet = sets.largerSet, next = smallerSetIterator.next(); !next.done;) {
      largerSet.has(next.value) && resultSet.add(next.value), next = smallerSetIterator.next();
    }
    return resultSet;
  };
}, "es_next", "es6");
$jscomp.polyfill("Set.prototype.isSubsetOf", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    if (this.size > other.size) {
      return !1;
    }
    for (var iterator = this.keys(), next = iterator.next(); !next.done;) {
      if (!other.has(next.value)) {
        return !1;
      }
      next = iterator.next();
    }
    return !0;
  };
}, "es_next", "es6");
$jscomp.polyfill("Set.prototype.isSupersetOf", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    if (this.size < other.size) {
      return !1;
    }
    for (var iterator = $jscomp.checkIsValidIterator(other.keys()), next = iterator.next(); !next.done;) {
      if (!this.has(next.value)) {
        return !1;
      }
      next = iterator.next();
    }
    return !0;
  };
}, "es_next", "es6");
$jscomp.polyfill("Set.prototype.isDisjointFrom", function(orig) {
  return orig ? orig : function(other) {
    $jscomp.checkIsSetInstance(this);
    $jscomp.checkIsSetLike(other);
    for (var sets = $jscomp.getSmallerAndLargerSets(this, other), smallerSetIterator = sets.smallerSetIterator, largerSet = sets.largerSet, next = smallerSetIterator.next(); !next.done;) {
      if (largerSet.has(next.value)) {
        return !1;
      }
      next = smallerSetIterator.next();
    }
    return !0;
  };
}, "es_next", "es6");
$jscomp.checkIsSetLike = function(other) {
  if (typeof other !== "object" || other === null || typeof other.size !== "number" || other.size < 0 || typeof other.keys !== "function" || typeof other.has !== "function") {
    throw new TypeError("Argument must be set-like");
  }
};
$jscomp.checkIsValidIterator = function(iterator) {
  if (typeof iterator !== "object" || iterator === null || typeof iterator.next !== "function") {
    throw new TypeError("Invalid iterator.");
  }
  return iterator;
};
$jscomp.getSmallerAndLargerSets = function(thisSet, otherSet) {
  return thisSet.size <= otherSet.size ? {smallerSetIterator:thisSet.keys(), largerSet:otherSet} : {smallerSetIterator:$jscomp.checkIsValidIterator(otherSet.keys()), largerSet:thisSet};
};
$jscomp.checkIsSetInstance = function(obj) {
  if (!(obj instanceof Set)) {
    throw new TypeError("Method must be called on an instance of Set.");
  }
};
$jscomp.polyfill("String.prototype.at", function(orig) {
  return orig ? orig : $jscomp.atMethod;
}, "es_next", "es5");
$jscomp.polyfill("Array.prototype.flat", function(orig) {
  return orig ? orig : function(depth) {
    depth = depth === void 0 ? 1 : depth;
    var flattened = [];
    Array.prototype.forEach.call(this, function(element) {
      if (Array.isArray(element) && depth > 0) {
        var inner = Array.prototype.flat.call(element, depth - 1);
        flattened.push.apply(flattened, inner);
      } else {
        flattened.push(element);
      }
    });
    return flattened;
  };
}, "es9", "es5");
$jscomp.polyfill("Array.prototype.flatMap", function(orig) {
  return orig ? orig : function(callback, thisArg) {
    var mapped = [];
    Array.prototype.forEach.call(this, function(element, index) {
      var result = callback.call(thisArg, element, index, this);
      Array.isArray(result) ? mapped.push.apply(mapped, result) : mapped.push(result);
    });
    return mapped;
  };
}, "es9", "es5");
$jscomp.polyfill("Promise.prototype.finally", function(orig) {
  return orig ? orig : function(onFinally) {
    return this.then(function(value) {
      return Promise.resolve(onFinally()).then(function() {
        return value;
      });
    }, function(reason) {
      return Promise.resolve(onFinally()).then(function() {
        throw reason;
      });
    });
  };
}, "es9", "es3");
$jscomp.polyfill("Array.prototype.includes", function(orig) {
  return orig ? orig : function(searchElement, opt_fromIndex) {
    var array = this;
    array instanceof String && (array = String(array));
    var len = array.length, i = opt_fromIndex || 0;
    for (i < 0 && (i = Math.max(i + len, 0)); i < len; i++) {
      var element = array[i];
      if (element === searchElement || Object.is(element, searchElement)) {
        return !0;
      }
    }
    return !1;
  };
}, "es7", "es3");
$jscomp.polyfill("Array.prototype.values", function(orig) {
  return orig ? orig : function() {
    return $jscomp.iteratorFromArray(this, function(k, v) {
      return v;
    });
  };
}, "es8", "es3");
$jscomp.polyfill("Object.entries", function(orig) {
  return orig ? orig : function(obj) {
    var result = [], key;
    for (key in obj) {
      $jscomp.owns(obj, key) && result.push([key, obj[key]]);
    }
    return result;
  };
}, "es8", "es3");
$jscomp.polyfill("Object.getOwnPropertyDescriptors", function(orig) {
  return orig ? orig : function(obj) {
    for (var result = {}, keys = Reflect.ownKeys(obj), i = 0; i < keys.length; i++) {
      result[keys[i]] = Object.getOwnPropertyDescriptor(obj, keys[i]);
    }
    return result;
  };
}, "es8", "es5");
$jscomp.polyfill("Object.values", function(orig) {
  return orig ? orig : function(obj) {
    var result = [], key;
    for (key in obj) {
      $jscomp.owns(obj, key) && result.push(obj[key]);
    }
    return result;
  };
}, "es8", "es3");
$jscomp.stringPadding = function(padString, padLength) {
  var padding = padString !== void 0 ? String(padString) : " ";
  return padLength > 0 && padding ? padding.repeat(Math.ceil(padLength / padding.length)).substring(0, padLength) : "";
};
$jscomp.polyfill("String.prototype.padEnd", function(orig) {
  return orig ? orig : function(targetLength, opt_padString) {
    var string = $jscomp.checkStringArgs(this, null, "padStart");
    return string + $jscomp.stringPadding(opt_padString, targetLength - string.length);
  };
}, "es8", "es3");
$jscomp.polyfill("String.prototype.padStart", function(orig) {
  return orig ? orig : function(targetLength, opt_padString) {
    var string = $jscomp.checkStringArgs(this, null, "padStart");
    return $jscomp.stringPadding(opt_padString, targetLength - string.length) + string;
  };
}, "es8", "es3");
$jscomp.polyfill("AsyncContext", function(original) {
  return original || {};
}, "es_unstable", "es3");
$jscomp.asyncContextEnter = function(exit) {
  return $jscomp.asyncContextIdentity;
};
$jscomp.asyncContextStart = function(suspend) {
  return $jscomp.asyncContextEnter;
};
$jscomp.asyncContextIdentity = function(x) {
  return x;
};
$jscomp.AsyncContextSnapshot = function() {
};
$jscomp.AsyncContextSnapshotCtor = function() {
};
$jscomp.asyncContextSnapshot = void 0;
$jscomp.polyfill("AsyncContext.Snapshot", function(original) {
  function Snapshot() {
    this.$initializeSnapshot();
  }
  if (original) {
    return original;
  }
  Snapshot.wrap = function(fn) {
    return fn;
  };
  Snapshot.prototype.run = function(fn) {
    return fn.apply(null, Array.prototype.slice.call(arguments, 1));
  };
  Snapshot.prototype.$initializeSnapshot = function() {
  };
  return $jscomp.asyncContextSnapshot = Snapshot;
}, "es_unstable", "es3");
$jscomp.patch = function(target, patcher) {
  // $jscomp.polyfillUnisolated(target, function(original) {
  //   return original && patcher(original);
  // });
};
$jscomp.currentContext = [];
$jscomp.asyncContextShouldInstall = !1;
$jscomp.polyfill("AsyncContext.Variable", function(original) {
  function Variable(options) {
    this.name = options && options.name || "";
    this.index = index++;
    this.defaultValue = options ? options.defaultValue : void 0;
  }
  if (original) {
    var start = original["\u1d43\u1d9cstart"];
    typeof start === "function" && ($jscomp.asyncContextStart = start);
    var enter = original._JSC;
    typeof enter === "function" && ($jscomp.asyncContextEnter = enter);
    return original;
  }
  $jscomp.asyncContextShouldInstall = !0;
  $jscomp.asyncContextIdentity = function(x) {
    return x;
  };
  var index = 0;
  Variable.prototype.get = function() {
    return this.index in $jscomp.currentContext ? $jscomp.currentContext[this.index] : this.defaultValue;
  };
  Variable.prototype.run = function(value, callback, var_args) {
    if (!$jscomp.INSTRUMENT_ASYNC_CONTEXT) {
      throw Error("AsyncContext.Variable does not work unless compiled with --instrument_async_context");
    }
    var save = $jscomp.currentContext;
    ($jscomp.currentContext = save.slice())[this.index] = value;
    try {
      return callback.apply(null, Array.prototype.slice.call(arguments, 2));
    } finally {
      $jscomp.currentContext = save;
    }
  };
  Variable["\u1d43\u1d9cstart"] = $jscomp.asyncContextStart = function(suspend) {
    var functionContext = $jscomp.currentContext, outerContext = suspend ? void 0 : $jscomp.currentContext;
    return function(reenter) {
      return function(value) {
        reenter ? (outerContext = outerContext || $jscomp.currentContext, $jscomp.currentContext = functionContext) : outerContext && ($jscomp.currentContext = outerContext, outerContext = void 0);
        return value;
      };
    };
  };
  Variable._JSC = $jscomp.asyncContextEnter = function(exit) {
    var swapper = $jscomp.asyncContextStart(exit);
    return function(value, reenter) {
      return swapper(reenter)(value);
    };
  };
  $jscomp.asyncContextWrap = function(callback) {
    var context = $jscomp.currentContext;
    return function() {
      var save = $jscomp.currentContext;
      $jscomp.currentContext = context;
      try {
        return callback.apply(this, arguments);
      } finally {
        $jscomp.currentContext = save;
      }
    };
  };
  var snapshot = $jscomp.asyncContextSnapshot;
  snapshot && (snapshot.prototype.$initializeSnapshot = function() {
    this.$savedContext = $jscomp.currentContext;
  }, snapshot.prototype.run = function(callback) {
    var save = $jscomp.currentContext;
    $jscomp.currentContext = this.$savedContext;
    try {
      return callback.apply(null, Array.prototype.slice.call(arguments, 1));
    } finally {
      $jscomp.currentContext = save;
    }
  }, snapshot.wrap = $jscomp.asyncContextWrap);
  return Variable;
}, "es_unstable", "es3");
$jscomp.INSTRUMENT_ASYNC_CONTEXT && $jscomp.asyncContextShouldInstall && function() {
  var wrap = function(var_args) {
    var indices = arguments;
    return function(fn) {
      function wrapped() {
        for (var i = 0; i < indices.length; i++) {
          var index = indices[i], arg = arguments[index];
          typeof arg === "function" && (arguments[index] = $jscomp.asyncContextWrap(arg));
        }
        return fn.apply(this, arguments);
      }
      if (!fn) {
        return fn;
      }
      try {
        $jscomp.defineProperty(wrapped, "name", {value:fn.name}), $jscomp.defineProperty(wrapped, "length", {value:fn.length}), $jscomp.defineProperty(wrapped, "toString", {enumerable:!1, configurable:!0, writable:!0, value:function() {
          return fn.toString();
        }});
      } catch (ignored) {
      }
      return wrapped;
    };
  }, wrapFirst = wrap(0);
  $jscomp.patch("Promise", function(original) {
    var p = original.prototype;
    p.then = wrap(0, 1)(p.then);
    p["catch"] = wrapFirst(p["catch"]);
    p["finally"] = wrapFirst(p["finally"]);
    return original;
  });
  $jscomp.patch("queueMicrotask", wrapFirst);
  $jscomp.patch("requestAnimationFrame", wrapFirst);
  $jscomp.patch("requestIdleCallback", wrapFirst);
  $jscomp.patch("setImmediate", wrapFirst);
  $jscomp.patch("setInterval", wrapFirst);
  $jscomp.patch("setTimeout", wrapFirst);
  $jscomp.patch("scheduler.postTask", wrapFirst);
  $jscomp.patch("HTMLCanvasElement.prototype.toBlob", wrapFirst);
  $jscomp.patch("Database.prototype.transaction", wrap(0, 1, 2));
  $jscomp.patch("Database.prototype.readTransaction", wrap(0, 1, 2));
  $jscomp.patch("Database.prototype.changeVersion", wrap(2, 3, 4));
  $jscomp.patch("DataTransferItem.prototype.getAsString", wrapFirst);
  $jscomp.patch("BaseAudioContext.prototype.decodeAudioData", wrap(1, 2));
  $jscomp.patch("FileSystemEntry.prototype.getParent", wrap(0, 1));
  $jscomp.patch("FileSystemDirectoryEntry.prototype.getFile", wrap(2, 3));
  $jscomp.patch("FileSystemDirectoryEntry.prototype.getDirectory", wrap(2, 3));
  $jscomp.patch("FileSystemDirectoryReader.prototype.readEntries", wrap(0, 1));
  $jscomp.patch("FileSystemFileEntry.prototype.file", wrap(0, 1));
  $jscomp.patch("MediaSession.prototype.setActionHandler", wrap(1));
}();
$jscomp.polyfill("Object.fromEntries", function(orig) {
  return orig ? orig : function(iter) {
    var obj = {};
    if (!(Symbol.iterator in iter)) {
      throw new TypeError("" + iter + " is not iterable");
    }
    for (var iterator = iter[Symbol.iterator].call(iter), result = iterator.next(); !result.done; result = iterator.next()) {
      var pair = result.value;
      if (Object(pair) !== pair) {
        throw new TypeError("iterable for fromEntries should yield objects");
      }
      obj[pair[0]] = pair[1];
    }
    return obj;
  };
}, "es_2019", "es3");
$jscomp.polyfill("String.prototype.trimRight", function(orig) {
  function polyfill() {
    return this.replace(/[\s\xa0]+$/, "");
  }
  return orig || polyfill;
}, "es_2019", "es3");
$jscomp.polyfill("String.prototype.trimEnd", function(orig) {
  return orig || String.prototype.trimRight;
}, "es_2019", "es3");
$jscomp.polyfill("String.prototype.trimLeft", function(orig) {
  function polyfill() {
    return this.replace(/^[\s\xa0]+/, "");
  }
  return orig || polyfill;
}, "es_2019", "es3");
$jscomp.polyfill("String.prototype.trimStart", function(orig) {
  return orig || String.prototype.trimLeft;
}, "es_2019", "es3");
$jscomp.polyfill("Promise.allSettled", function(orig) {
  function fulfilledResult(value) {
    return {status:"fulfilled", value:value};
  }
  function rejectedResult(reason) {
    return {status:"rejected", reason:reason};
  }
  return orig ? orig : function(thenablesOrValues) {
    var PromiseConstructor = this, wrappedResults = Array.from(thenablesOrValues, function(maybeThenable) {
      return PromiseConstructor.resolve(maybeThenable).then(fulfilledResult, rejectedResult);
    });
    return PromiseConstructor.all(wrappedResults);
  };
}, "es_2020", "es3");
$jscomp.polyfill("String.prototype.matchAll", function(orig) {
  return orig ? orig : function(regexp) {
    if (regexp instanceof RegExp && !regexp.global) {
      throw new TypeError("RegExp passed into String.prototype.matchAll() must have global tag.");
    }
    var regexCopy = new RegExp(regexp, regexp instanceof RegExp ? void 0 : "g"), matchString = this, finished = !1, matchAllIterator = {next:function() {
      if (finished) {
        return {value:void 0, done:!0};
      }
      var match = regexCopy.exec(matchString);
      if (!match) {
        return finished = !0, {value:void 0, done:!0};
      }
      match[0] === "" && (regexCopy.lastIndex += 1);
      return {value:match, done:!1};
    }};
    matchAllIterator[Symbol.iterator] = function() {
      return matchAllIterator;
    };
    return matchAllIterator;
  };
}, "es_2020", "es3");
$jscomp.polyfill("globalThis", function(orig) {
  return orig || $jscomp.global;
}, "es_2020", "es3");
$jscomp.makeAsyncIterator = function(iterable) {
  var asyncIteratorFunction = iterable[Symbol.asyncIterator];
  return asyncIteratorFunction !== void 0 ? asyncIteratorFunction.call(iterable) : new $jscomp.AsyncIteratorFromSyncWrapper($jscomp.makeIterator(iterable));
};
$jscomp.AsyncIteratorFromSyncWrapper = function(iterator) {
  this[Symbol.asyncIterator] = function() {
    return this;
  };
  this[Symbol.iterator] = function() {
    return iterator;
  };
  this.next = function(param) {
    return Promise.resolve(iterator.next(param));
  };
  this["throw"] = function(param) {
    return new Promise(function(resolve, reject) {
      var rethrow = iterator["throw"];
      if (rethrow !== void 0) {
        resolve(rethrow.call(iterator, param));
      } else {
        var close = iterator["return"];
        close !== void 0 && close.call(iterator);
        reject(new TypeError("no `throw` method"));
      }
    });
  };
  iterator["return"] !== void 0 && (this["return"] = function(param) {
    return Promise.resolve(iterator["return"](param));
  });
};
$jscomp.AsyncGeneratorWrapper$ActionEnum = {YIELD_VALUE:0, YIELD_STAR:1, AWAIT_VALUE:2};
$jscomp.AsyncGeneratorWrapper$ActionRecord = function(action, value) {
  this.action = action;
  this.value = value;
};
$jscomp.AsyncGeneratorWrapper$GeneratorMethod = {NEXT:"next", THROW:"throw", RETURN:"return"};
$jscomp.AsyncGeneratorWrapper$ExecutionFrame_ = function(method, param, resolve, reject) {
  this.method = method;
  this.param = param;
  this.resolve = resolve;
  this.reject = reject;
};
$jscomp.AsyncGeneratorWrapper$ExecutionNode_ = function(frame, next) {
  this.frame = frame;
  this.next = next;
};
$jscomp.AsyncGeneratorWrapper$ExecutionQueue_ = function() {
  this.tail_ = this.head_ = null;
};
$jscomp.AsyncGeneratorWrapper$ExecutionQueue_.prototype.isEmpty = function() {
  return this.head_ === null;
};
$jscomp.AsyncGeneratorWrapper$ExecutionQueue_.prototype.first = function() {
  if (this.head_) {
    return this.head_.frame;
  }
  throw Error("no frames in executionQueue");
};
$jscomp.AsyncGeneratorWrapper$ExecutionQueue_.prototype.drop = function() {
  this.head_ && (this.head_ = this.head_.next, this.head_ || (this.tail_ = null));
};
$jscomp.AsyncGeneratorWrapper$ExecutionQueue_.prototype.enqueue = function(newFrame) {
  var node = new $jscomp.AsyncGeneratorWrapper$ExecutionNode_(newFrame, null);
  this.tail_ ? this.tail_.next = node : this.head_ = node;
  this.tail_ = node;
};
$jscomp.AsyncGeneratorWrapper = function(generator) {
  this.generator_ = generator;
  this.delegate_ = null;
  this.executionQueue_ = new $jscomp.AsyncGeneratorWrapper$ExecutionQueue_();
  this[Symbol.asyncIterator] = function() {
    return this;
  };
  var self = this;
  this.boundHandleDelegateResult_ = function(record) {
    self.handleDelegateResult_(record);
  };
  this.boundHandleDelegateError_ = function(thrownError) {
    self.handleDelegateError_(thrownError);
  };
  this.boundRejectAndClose_ = function(err) {
    self.rejectAndClose_(err);
  };
};
$jscomp.AsyncGeneratorWrapper.prototype.enqueueMethod_ = function(method, param) {
  var self = this;
  return new Promise(function(resolve, reject) {
    var wasEmpty = self.executionQueue_.isEmpty();
    self.executionQueue_.enqueue(new $jscomp.AsyncGeneratorWrapper$ExecutionFrame_(method, param, resolve, reject));
    wasEmpty && self.runFrame_();
  });
};
$jscomp.AsyncGeneratorWrapper.prototype.next = function(opt_value) {
  return this.enqueueMethod_($jscomp.AsyncGeneratorWrapper$GeneratorMethod.NEXT, opt_value);
};
$jscomp.AsyncGeneratorWrapper.prototype["return"] = function(value) {
  return this.enqueueMethod_($jscomp.AsyncGeneratorWrapper$GeneratorMethod.RETURN, new $jscomp.AsyncGeneratorWrapper$ActionRecord($jscomp.AsyncGeneratorWrapper$ActionEnum.YIELD_VALUE, value));
};
$jscomp.AsyncGeneratorWrapper.prototype["throw"] = function(exception) {
  return this.enqueueMethod_($jscomp.AsyncGeneratorWrapper$GeneratorMethod.THROW, exception);
};
$jscomp.AsyncGeneratorWrapper.prototype.runFrame_ = function() {
  if (!this.executionQueue_.isEmpty()) {
    try {
      this.delegate_ ? this.runDelegateFrame_() : this.runGeneratorFrame_();
    } catch (err) {
      this.rejectAndClose_(err);
    }
  }
};
$jscomp.AsyncGeneratorWrapper.prototype.runGeneratorFrame_ = function() {
  var self = this, frame = this.executionQueue_.first();
  try {
    var genRec = this.generator_[frame.method](frame.param);
    if (genRec.value instanceof $jscomp.AsyncGeneratorWrapper$ActionRecord) {
      switch(genRec.value.action) {
        case $jscomp.AsyncGeneratorWrapper$ActionEnum.YIELD_VALUE:
          Promise.resolve(genRec.value.value).then(function(resolvedValue) {
            frame.resolve({value:resolvedValue, done:genRec.done});
            self.executionQueue_.drop();
            self.runFrame_();
          }, function(e) {
            frame.reject(e);
            self.executionQueue_.drop();
            self.runFrame_();
          })["catch"](this.boundRejectAndClose_);
          break;
        case $jscomp.AsyncGeneratorWrapper$ActionEnum.YIELD_STAR:
          self.delegate_ = $jscomp.makeAsyncIterator(genRec.value.value);
          frame.method = $jscomp.AsyncGeneratorWrapper$GeneratorMethod.NEXT;
          frame.param = void 0;
          self.runFrame_();
          break;
        case $jscomp.AsyncGeneratorWrapper$ActionEnum.AWAIT_VALUE:
          Promise.resolve(genRec.value.value).then(function(resolvedValue) {
            frame.method = $jscomp.AsyncGeneratorWrapper$GeneratorMethod.NEXT;
            frame.param = resolvedValue;
            self.runFrame_();
          }, function(thrownErr) {
            frame.method = $jscomp.AsyncGeneratorWrapper$GeneratorMethod.THROW;
            frame.param = thrownErr;
            self.runFrame_();
          })["catch"](this.boundRejectAndClose_);
          break;
        default:
          throw Error("Unrecognized AsyncGeneratorWrapper$ActionEnum");
      }
    } else {
      frame.resolve(genRec), self.executionQueue_.drop(), self.runFrame_();
    }
  } catch (e) {
    frame.reject(e), self.executionQueue_.drop(), self.runFrame_();
  }
};
$jscomp.AsyncGeneratorWrapper.prototype.runDelegateFrame_ = function() {
  if (!this.delegate_) {
    throw Error("no delegate to perform execution");
  }
  var frame = this.executionQueue_.first();
  if (frame.method in this.delegate_) {
    try {
      this.delegate_[frame.method](frame.param).then(this.boundHandleDelegateResult_, this.boundHandleDelegateError_)["catch"](this.boundRejectAndClose_);
    } catch (err) {
      this.handleDelegateError_(err);
    }
  } else {
    this.delegate_ = null, this.runFrame_();
  }
};
$jscomp.AsyncGeneratorWrapper.prototype.handleDelegateResult_ = function(record) {
  var frame = this.executionQueue_.first();
  record.done === !0 ? (this.delegate_ = null, frame.method = $jscomp.AsyncGeneratorWrapper$GeneratorMethod.NEXT, frame.param = record.value) : (frame.resolve({value:record.value, done:!1}), this.executionQueue_.drop());
  this.runFrame_();
};
$jscomp.AsyncGeneratorWrapper.prototype.handleDelegateError_ = function(thrownError) {
  var frame = this.executionQueue_.first();
  this.delegate_ = null;
  frame.method = $jscomp.AsyncGeneratorWrapper$GeneratorMethod.THROW;
  frame.param = thrownError;
  this.runFrame_();
};
$jscomp.AsyncGeneratorWrapper.prototype.rejectAndClose_ = function(err) {
  this.executionQueue_.isEmpty() || (this.executionQueue_.first().reject(err), this.executionQueue_.drop());
  this.delegate_ && "return" in this.delegate_ && (this.delegate_["return"](void 0), this.delegate_ = null);
  this.generator_["return"](void 0);
  this.runFrame_();
};
$jscomp.generator = {};
$jscomp.generator.ensureIteratorResultIsObject_ = function(result) {
  if (!(result instanceof Object)) {
    throw new TypeError("Iterator result " + result + " is not an object");
  }
};
$jscomp.generator.Context = function() {
  this.isRunning_ = !1;
  this.yieldAllIterator_ = null;
  this.yieldResult = void 0;
  this.nextAddress = 1;
  this.finallyAddress_ = this.catchAddress_ = 0;
  this.finallyContexts_ = this.abruptCompletion_ = null;
};
$jscomp.generator.Context.prototype.start_ = function() {
  if (this.isRunning_) {
    throw new TypeError("Generator is already running");
  }
  this.isRunning_ = !0;
};
$jscomp.generator.Context.prototype.stop_ = function() {
  this.isRunning_ = !1;
};
$jscomp.generator.Context.prototype.jumpToErrorHandler_ = function() {
  this.nextAddress = this.catchAddress_ || this.finallyAddress_;
};
$jscomp.generator.Context.prototype.next_ = function(value) {
  this.yieldResult = value;
};
$jscomp.generator.Context.prototype.throw_ = function(e) {
  this.abruptCompletion_ = {exception:e, isException:!0};
  this.jumpToErrorHandler_();
};
$jscomp.generator.Context.prototype["return"] = function(value) {
  this.abruptCompletion_ = {"return":value};
  this.nextAddress = this.finallyAddress_;
};
$jscomp.generator.Context.prototype.jumpThroughFinallyBlocks = function(nextAddress) {
  this.abruptCompletion_ = {jumpTo:nextAddress};
  this.nextAddress = this.finallyAddress_;
};
$jscomp.generator.Context.prototype.yield = function(value, resumeAddress) {
  this.nextAddress = resumeAddress;
  return {value:value};
};
$jscomp.generator.Context.prototype.yieldAll = function(iterable, resumeAddress) {
  var iterator = $jscomp.makeIterator(iterable), result = iterator.next();
  $jscomp.generator.ensureIteratorResultIsObject_(result);
  if (result.done) {
    this.yieldResult = result.value, this.nextAddress = resumeAddress;
  } else {
    return this.yieldAllIterator_ = iterator, this.yield(result.value, resumeAddress);
  }
};
$jscomp.generator.Context.prototype.jumpTo = function(nextAddress) {
  this.nextAddress = nextAddress;
};
$jscomp.generator.Context.prototype.jumpToEnd = function() {
  this.nextAddress = 0;
};
$jscomp.generator.Context.prototype.setCatchFinallyBlocks = function(catchAddress, finallyAddress) {
  this.catchAddress_ = catchAddress;
  finallyAddress != void 0 && (this.finallyAddress_ = finallyAddress);
};
$jscomp.generator.Context.prototype.setFinallyBlock = function(finallyAddress) {
  this.catchAddress_ = 0;
  this.finallyAddress_ = finallyAddress || 0;
};
$jscomp.generator.Context.prototype.leaveTryBlock = function(nextAddress, catchAddress) {
  this.nextAddress = nextAddress;
  this.catchAddress_ = catchAddress || 0;
};
$jscomp.generator.Context.prototype.enterCatchBlock = function(nextCatchBlockAddress) {
  this.catchAddress_ = nextCatchBlockAddress || 0;
  var exception = this.abruptCompletion_.exception;
  this.abruptCompletion_ = null;
  return exception;
};
$jscomp.generator.Context.prototype.enterFinallyBlock = function(nextCatchAddress, nextFinallyAddress, finallyDepth) {
  finallyDepth ? this.finallyContexts_[finallyDepth] = this.abruptCompletion_ : this.finallyContexts_ = [this.abruptCompletion_];
  this.catchAddress_ = nextCatchAddress || 0;
  this.finallyAddress_ = nextFinallyAddress || 0;
};
$jscomp.generator.Context.prototype.leaveFinallyBlock = function(nextAddress, finallyDepth) {
  var preservedContext = this.finallyContexts_.splice(finallyDepth || 0)[0], abruptCompletion = this.abruptCompletion_ = this.abruptCompletion_ || preservedContext;
  if (abruptCompletion) {
    if (abruptCompletion.isException) {
      return this.jumpToErrorHandler_();
    }
    abruptCompletion.jumpTo != void 0 && this.finallyAddress_ < abruptCompletion.jumpTo ? (this.nextAddress = abruptCompletion.jumpTo, this.abruptCompletion_ = null) : this.nextAddress = this.finallyAddress_;
  } else {
    this.nextAddress = nextAddress;
  }
};
$jscomp.generator.Context.prototype.forIn = function(object) {
  return new $jscomp.generator.Context.PropertyIterator(object);
};
$jscomp.generator.Context.PropertyIterator = function(object) {
  this.object_ = object;
  this.properties_ = [];
  for (var property in object) {
    this.properties_.push(property);
  }
  this.properties_.reverse();
};
$jscomp.generator.Context.PropertyIterator.prototype.getNext = function() {
  for (; this.properties_.length > 0;) {
    var property = this.properties_.pop();
    if (property in this.object_) {
      return property;
    }
  }
  return null;
};
$jscomp.generator.Engine_ = function(program) {
  this.context_ = new $jscomp.generator.Context();
  this.program_ = program;
};
$jscomp.generator.Engine_.prototype.next_ = function(value) {
  this.context_.start_();
  if (this.context_.yieldAllIterator_) {
    return this.yieldAllStep_(this.context_.yieldAllIterator_.next, value, this.context_.next_);
  }
  this.context_.next_(value);
  return this.nextStep_();
};
$jscomp.generator.Engine_.prototype.return_ = function(value) {
  this.context_.start_();
  var yieldAllIterator = this.context_.yieldAllIterator_;
  if (yieldAllIterator) {
    return this.yieldAllStep_("return" in yieldAllIterator ? yieldAllIterator["return"] : function(v) {
      return {value:v, done:!0};
    }, value, this.context_["return"]);
  }
  this.context_["return"](value);
  return this.nextStep_();
};
$jscomp.generator.Engine_.prototype.throw_ = function(exception) {
  this.context_.start_();
  if (this.context_.yieldAllIterator_) {
    return this.yieldAllStep_(this.context_.yieldAllIterator_["throw"], exception, this.context_.next_);
  }
  this.context_.throw_(exception);
  return this.nextStep_();
};
$jscomp.generator.Engine_.prototype.yieldAllStep_ = function(action, value, nextAction) {
  try {
    var result = action.call(this.context_.yieldAllIterator_, value);
    $jscomp.generator.ensureIteratorResultIsObject_(result);
    if (!result.done) {
      return this.context_.stop_(), result;
    }
    var resultValue = result.value;
  } catch (e) {
    return this.context_.yieldAllIterator_ = null, this.context_.throw_(e), this.nextStep_();
  }
  this.context_.yieldAllIterator_ = null;
  nextAction.call(this.context_, resultValue);
  return this.nextStep_();
};
$jscomp.generator.Engine_.prototype.nextStep_ = function() {
  for (; this.context_.nextAddress;) {
    try {
      var yieldValue = this.program_(this.context_);
      if (yieldValue) {
        return this.context_.stop_(), {value:yieldValue.value, done:!1};
      }
    } catch (e) {
      this.context_.yieldResult = void 0, this.context_.throw_(e);
    }
  }
  this.context_.stop_();
  if (this.context_.abruptCompletion_) {
    var abruptCompletion = this.context_.abruptCompletion_;
    this.context_.abruptCompletion_ = null;
    if (abruptCompletion.isException) {
      throw abruptCompletion.exception;
    }
    return {value:abruptCompletion["return"], done:!0};
  }
  return {value:void 0, done:!0};
};
$jscomp.generator.Generator_ = function(engine) {
  this.next = function(opt_value) {
    return engine.next_(opt_value);
  };
  this["throw"] = function(exception) {
    return engine.throw_(exception);
  };
  this["return"] = function(value) {
    return engine.return_(value);
  };
  this[Symbol.iterator] = function() {
    return this;
  };
};
$jscomp.generator.createGenerator = function(generator, program) {
  var result = new $jscomp.generator.Generator_(new $jscomp.generator.Engine_(program));
  $jscomp.setPrototypeOf && generator.prototype && $jscomp.setPrototypeOf(result, generator.prototype);
  return result;
};
$jscomp.asyncExecutePromiseGenerator = function(generator) {
  function passValueToGenerator(value) {
    return generator.next(value);
  }
  function passErrorToGenerator(error) {
    return generator["throw"](error);
  }
  return new Promise(function(resolve, reject) {
    function handleGeneratorRecord(genRec) {
      genRec.done ? resolve(genRec.value) : Promise.resolve(genRec.value).then(passValueToGenerator, passErrorToGenerator).then(handleGeneratorRecord, reject);
    }
    handleGeneratorRecord(generator.next());
  });
};
$jscomp.asyncExecutePromiseGeneratorFunction = function(generatorFunction) {
  return $jscomp.asyncExecutePromiseGenerator(generatorFunction());
};
$jscomp.asyncExecutePromiseGeneratorProgram = function(program) {
  return $jscomp.asyncExecutePromiseGenerator(new $jscomp.generator.Generator_(new $jscomp.generator.Engine_(program)));
};
$jscomp.createTemplateTagFirstArg = function(arrayStrings) {
  return $jscomp.createTemplateTagFirstArgWithRaw(arrayStrings, arrayStrings);
};
$jscomp.createTemplateTagFirstArgWithRaw = function(arrayStrings, rawArrayStrings) {
  arrayStrings.raw = rawArrayStrings;
  Object.freeze && (Object.freeze(arrayStrings), Object.freeze(rawArrayStrings));
  return arrayStrings;
};
$jscomp.arrayFromIterator = function(iterator) {
  for (var i, arr = []; !(i = iterator.next()).done;) {
    arr.push(i.value);
  }
  return arr;
};
$jscomp.arrayFromIterable = function(iterable) {
  return iterable instanceof Array ? iterable : $jscomp.arrayFromIterator($jscomp.makeIterator(iterable));
};
$jscomp.getRestArguments = function() {
  for (var startIndex = Number(this), restArgs = [], i = startIndex; i < arguments.length; i++) {
    restArgs[i - startIndex] = arguments[i];
  }
  return restArgs;
};
(function() {
  function callRequireCallback(callback, opt_module) {
    var oldPath = currentModulePath;
    try {
      opt_module ? (currentModulePath = opt_module.id, callback.call(opt_module, createRequire(opt_module), opt_module.exports, opt_module)) : callback($jscomp.require);
    } finally {
      currentModulePath = oldPath;
    }
  }
  function maybeNormalizePath(root, absOrRelativePath) {
    if (absOrRelativePath.startsWith("./") || absOrRelativePath.startsWith("../")) {
      for (var components = (root + "/../" + absOrRelativePath).split("/"), i = 0; i < components.length;) {
        components[i] == "." ? components.splice(i, 1) : i && components[i] == ".." && components[i - 1] && components[i - 1] != ".." ? components.splice(--i, 2) : i++;
      }
      return components.join("/");
    }
    return absOrRelativePath;
  }
  function createRequire(opt_module) {
    function require(absOrRelativePath) {
      var absPath = absOrRelativePath;
      opt_module && (absPath = maybeNormalizePath(opt_module.id, absPath));
      var id = absPath, cacheEntry = moduleCache.get(id);
      if (cacheEntry === void 0) {
        throw Error("Module " + id + " does not exist.");
      }
      return cacheEntry.load();
    }
    require.ensure = function(requires, callback) {
      if (currentModulePath) {
        for (var i = 0; i < requires.length; i++) {
          requires[i] = maybeNormalizePath(currentModulePath, requires[i]);
        }
      }
      var blockingRequires = [];
      for (i = 0; i < requires.length; i++) {
        var required = moduleCache.get(requires[i]);
        required && !required.blockingDeps.size || blockingRequires.push(requires[i]);
      }
      if (blockingRequires.length) {
        var requireSet = new Set(blockingRequires), callbackEntry = new CallbackEntry(requireSet, callback);
        requireSet.forEach(function(require) {
          var arr = ensureMap.get(require);
          arr || (arr = [], ensureMap.set(require, arr));
          arr.push(callbackEntry);
        });
      } else {
        callback(require);
      }
    };
    return require;
  }
  function markAvailable(absModulePath) {
    var ensures = ensureMap.get(absModulePath);
    if (ensures) {
      for (var i = 0; i < ensures.length; i++) {
        var entry = ensures[i];
        entry.requireSet["delete"](absModulePath);
        entry.requireSet.size || (ensures.splice(i--, 1), callRequireCallback(entry.callback));
      }
      ensures.length || ensureMap["delete"](absModulePath);
    }
  }
  function getTransitiveBlockingDepsOf(moduleId) {
    var cacheEntry = moduleCache.get(moduleId), blocking = new Set();
    cacheEntry ? cacheEntry.blockingDeps.forEach(function(dep) {
      getTransitiveBlockingDepsOf(dep).forEach(function(transitive) {
        blocking.add(transitive);
      });
    }) : blocking.add(moduleId);
    return blocking;
  }
  function addAsBlocking(blocked, blocker) {
    if (blocked.module.id != blocker) {
      var blockedModules = blockingModulePathToBlockedModules.get(blocker);
      blockedModules || (blockedModules = new Set(), blockingModulePathToBlockedModules.set(blocker, blockedModules));
      blockedModules.add(blocked);
      blocked.blockingDeps.add(blocker);
    }
  }
  function removeAsBlocking(cacheEntry) {
    var blocked = blockingModulePathToBlockedModules.get(cacheEntry.module.id);
    blocked && (blockingModulePathToBlockedModules["delete"](cacheEntry.module.id), blocked.forEach(function(blockedCacheEntry) {
      blockedCacheEntry.blockingDeps["delete"](cacheEntry.module.id);
      cacheEntry.blockingDeps.forEach(function(blocker) {
        addAsBlocking(blockedCacheEntry, blocker);
      });
      blockedCacheEntry.blockingDeps.size || (removeAsBlocking(blockedCacheEntry), markAvailable(blockedCacheEntry.module.id));
    }));
  }
  var Module = function(id, opt_exports) {
    this.id = id;
    this.exports = opt_exports || {};
  };
  Module.prototype.exportAllFrom = function(other) {
    var define = {}, key;
    for (key in other) {
      key == "default" || key in this.exports || key in define || (define[key] = {enumerable:!0, get:function(key) {
        return function() {
          return other[key];
        };
      }(key)});
    }
    $jscomp.global.Object.defineProperties(this.exports, define);
  };
  var CacheEntry = function(def, module, path) {
    this.def = def;
    this.module = module;
    this.path = path;
    this.blockingDeps = new Set();
  };
  CacheEntry.prototype.load = function() {
    if (this.def) {
      var def = this.def;
      this.def = null;
      callRequireCallback(def, this.module);
    }
    return this.module.exports;
  };
  var moduleCache = new Map(), currentModulePath = "";
  $jscomp.getCurrentModulePath = function() {
    return currentModulePath;
  };
  var ensureMap = new Map(), CallbackEntry = function(requireSet, callback) {
    this.requireSet = requireSet;
    this.callback = callback;
  };
  $jscomp.require = createRequire();
  $jscomp.hasModule = function(id) {
    return moduleCache.has(id);
  };
  $jscomp.registerModule = function(moduleDef, absModulePath, opt_shallowDeps) {
    if (moduleCache.has(absModulePath)) {
      throw Error("Module " + absModulePath + " has already been registered.");
    }
    if (currentModulePath) {
      throw Error("Cannot nest modules.");
    }
    for (var shallowDeps = opt_shallowDeps || [], i = 0; i < shallowDeps.length; i++) {
      shallowDeps[i] = maybeNormalizePath(absModulePath, shallowDeps[i]);
    }
    var blockingDeps = new Set();
    for (i = 0; i < shallowDeps.length; i++) {
      getTransitiveBlockingDepsOf(shallowDeps[i]).forEach(function(transitive) {
        blockingDeps.add(transitive);
      });
    }
    blockingDeps["delete"](absModulePath);
    var cacheEntry = new CacheEntry(moduleDef, new Module(absModulePath), absModulePath);
    moduleCache.set(absModulePath, cacheEntry);
    blockingDeps.forEach(function(blocker) {
      addAsBlocking(cacheEntry, blocker);
    });
    blockingDeps.size || markAvailable(cacheEntry.module.id);
    removeAsBlocking(cacheEntry);
  };
  var blockingModulePathToBlockedModules = new Map();
  $jscomp.registerAndLoadModule = function(moduleDef, absModulePath, shallowDeps) {
    $jscomp.require.ensure([absModulePath], function(require) {
      require(absModulePath);
    });
    $jscomp.registerModule(moduleDef, absModulePath, shallowDeps);
  };
  $jscomp.clearModules = function() {
    moduleCache.clear();
  };
})();
$jscomp = $jscomp || {};
$jscomp.global.$jscomp = $jscomp.global.$jscomp || {};
for (var k$jscomp$2 in $jscomp) {
  $jscomp.global.$jscomp[k$jscomp$2] = $jscomp[k$jscomp$2];
}
;}).call(this);
