// SOLUTION FOR STICKY SEARCH BAR
// Add this to your app/index.jsx file

// 1. First, extract search functionality into a separate component
const StickySearchBar = ({ searchQuery, onSearchChange }) => {
return (
<View style={stickySearchStyles.container}>
<View style={stickySearchStyles.searchContainer}>
<Ionicons
          name="search"
          size={20}
          color={theme.colors.textSecondary}
          style={stickySearchStyles.searchIcon}
        />
<TextInput
          style={stickySearchStyles.searchInput}
          placeholder="Search for restaurants, food..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={onSearchChange}
        />
{searchQuery.length > 0 && (
<TouchableOpacity
style={stickySearchStyles.clearButton}
onPress={() => onSearchChange("")} >
<Ionicons
              name="close-circle"
              size={20}
              color={theme.colors.textSecondary}
            />
</TouchableOpacity>
)}
</View>
</View>
);
};

// 2. Then modify your main return structure in index.jsx:
return (
<View style={styles.container}>
{/_ Header without search - this will scroll _/}
<ModernHeader
      onProfilePress={handleProfilePress}
      onNotificationPress={handleNotificationPress}
      notificationCount={3}
    />

    <ScrollView
      style={styles.scrollView}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[0]} // Makes the first element (search) sticky
    >
      {/* This search bar will stick to top when scrolling */}
      <StickySearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Rest of your content scrolls normally */}
      <CategoryList />
      <TrendingSection />
      <RecommendedSection />
      <DealsSection />
    </ScrollView>

  </View>
);

// 3. Add these styles to your index.jsx:
const stickySearchStyles = StyleSheet.create({
container: {
backgroundColor: 'rgba(255, 107, 53, 0.08)',
paddingHorizontal: 16,
paddingVertical: 8,
shadowColor: "#000",
shadowOffset: { width: 0, height: 1 },
shadowOpacity: 0.1,
shadowRadius: 2,
elevation: 3,
},
searchContainer: {
flexDirection: "row",
alignItems: "center",
backgroundColor: theme.colors.white,
borderRadius: 25,
paddingHorizontal: 16,
paddingVertical: 12,
shadowColor: "#000",
shadowOffset: { width: 0, height: 1 },
shadowOpacity: 0.1,
shadowRadius: 2,
elevation: 3,
},
searchIcon: {
marginRight: 12,
},
searchInput: {
flex: 1,
fontSize: 16,
color: theme.colors.textPrimary,
},
clearButton: {
padding: 4,
},
});

// 4. Also, in your ModernHeader component, REMOVE the search section
// since it will be handled separately as sticky
