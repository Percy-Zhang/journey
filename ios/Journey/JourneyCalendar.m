#import <React/RCTViewManager.h>
#import <UIKit/UIKit.h>

API_AVAILABLE(ios(16.0))
@interface JourneyCalendar : UICalendarView <UICalendarViewDelegate, UICalendarSelectionSingleDateDelegate>
@property (nonatomic, copy) NSDictionary<NSString *, NSNumber *> *entries;
@property (nonatomic, copy) NSDictionary *initialDate;
@property (nonatomic, copy) RCTDirectEventBlock onDateSelected;
@property (nonatomic, copy) RCTDirectEventBlock onHeightChange;
@end

@implementation JourneyCalendar {
  CGFloat _reportedHeight;
}

- (void)layoutSubviews
{
  [super layoutSubviews];
  CGFloat height = ceil(self.intrinsicContentSize.height);
  if (self.onHeightChange && height > 0 && height != _reportedHeight) {
    _reportedHeight = height;
    self.onHeightChange(@{@"height": @(height)});
  }
}

- (void)didSetProps:(NSArray<NSString *> *)changedProps
{
  if ([changedProps containsObject:@"initialDate"]) {
    NSDateComponents *date = [NSDateComponents new];
    date.year = [self.initialDate[@"year"] integerValue];
    date.month = [self.initialDate[@"month"] integerValue];
    date.day = [self.initialDate[@"day"] integerValue];
    UICalendarSelectionSingleDate *selection = [[UICalendarSelectionSingleDate alloc] initWithDelegate:self];
    self.selectionBehavior = selection;
    [self setVisibleDateComponents:date animated:NO];
    [selection setSelectedDate:date animated:NO];
  }
}

- (UICalendarViewDecoration *)calendarView:(UICalendarView *)calendarView
              decorationForDateComponents:(NSDateComponents *)date
{
  NSString *key = [NSString stringWithFormat:@"%ld-%ld-%ld", (long)date.year, (long)date.month, (long)date.day];
  NSNumber *favorite = self.entries[key];
  if (!favorite) return nil;
  UIColor *color = favorite.boolValue ? UIColor.systemYellowColor : UIColor.systemBlueColor;
  return [UICalendarViewDecoration decorationWithColor:color size:UICalendarViewDecorationSizeMedium];
}

- (void)dateSelection:(UICalendarSelectionSingleDate *)selection didSelectDate:(NSDateComponents *)date
{
  if (!date || !self.onDateSelected) return;
  self.onDateSelected(@{@"year": @(date.year).stringValue,
                        @"month": @(date.month).stringValue,
                        @"day": @(date.day).stringValue});
}
@end

@interface JourneyCalendarManager : RCTViewManager
@end

@implementation JourneyCalendarManager
RCT_EXPORT_MODULE(JourneyCalendar)
RCT_EXPORT_VIEW_PROPERTY(entries, NSDictionary)
RCT_EXPORT_VIEW_PROPERTY(initialDate, NSDictionary)
RCT_EXPORT_VIEW_PROPERTY(onDateSelected, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onHeightChange, RCTDirectEventBlock)

- (UIView *)view
{
  if (@available(iOS 16.0, *)) {
    JourneyCalendar *view = [JourneyCalendar new];
    view.overrideUserInterfaceStyle = UIUserInterfaceStyleLight;
    view.calendar = [NSCalendar calendarWithIdentifier:NSCalendarIdentifierGregorian];
    view.delegate = view;
    return view;
  }
  return [UIView new];
}
@end
